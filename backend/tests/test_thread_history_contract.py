"""HTTP contract for resolving and authorizing conversation threads."""
import unittest
from types import SimpleNamespace
from unittest.mock import Mock, patch

from fastapi.testclient import TestClient
from langchain_core.messages import HumanMessage

from main import app
from src.persistence.db.relational.conversation_record import ConversationRecord
from src.persistence.db.relational.conversation_repository import PostgresConversationRepository
from src.types.dtos.agent_catalog import AgentCatalog


class ThreadHistoryContractTests(unittest.TestCase):
    def setUp(self):
        self.conversation = ConversationRecord(
            id='conversation-test', sender_id='idealizador',
            participant_id='silas', thread_id='thread-test',
        )
        self.url = f'/threads/{self.conversation.thread_id}/messages'
        self.client = TestClient(app)
        self.addCleanup(self.client.close)
        self.enterContext(patch.object(app.state, 'conversation_pool', object(), create=True))
        self.checkpointer = self.enterContext(
            patch.object(app.state, 'checkpointer', Mock(), create=True)
        )
        self.lookup = self.enterContext(patch.object(
            PostgresConversationRepository, 'get_by_thread_id', return_value=self.conversation,
        ))

    def test_listing_exposes_the_persisted_thread_id(self):
        with (
            patch.object(PostgresConversationRepository, 'list_by_participant', return_value=[self.conversation]),
            patch('src.services.runners.postgres.conversation_history.get_agent_catalog',
                  return_value=AgentCatalog(agents=[])),
        ):
            response = self.client.get('/conversations', params={'sender_id': 'idealizador'})
        self.assertEqual(response.status_code, 200)
        summary = response.json()['data']['conversations'][0]
        self.assertEqual(summary['conversation_id'], self.conversation.id)
        self.assertEqual(summary['thread_id'], self.conversation.thread_id)

    def test_requires_sender_id_before_lookup(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, 422)
        self.lookup.assert_not_called()
        self.checkpointer.get_tuple.assert_not_called()

    def test_rejects_sender_outside_conversation_before_checkpoint_read(self):
        response = self.client.get(self.url, params={'sender_id': 'outro'})
        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.json()['error']['code'], 'CONVERSATION_FORBIDDEN')
        self.lookup.assert_called_once_with(self.conversation.thread_id)
        self.checkpointer.get_tuple.assert_not_called()

    def test_unknown_thread_never_reaches_checkpoint_read(self):
        self.lookup.return_value = None
        response = self.client.get(self.url, params={'sender_id': 'idealizador'})
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json()['error']['code'], 'CONVERSATION_NOT_FOUND')
        self.checkpointer.get_tuple.assert_not_called()

    def test_known_thread_can_have_no_checkpoint(self):
        self.checkpointer.get_tuple.return_value = None
        response = self.client.get(self.url, params={'sender_id': 'idealizador'})
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json()['error']['code'], 'CHECKPOINT_NOT_FOUND')

    def test_either_participant_can_read_requested_checkpoint(self):
        self.checkpointer.get_tuple.return_value = SimpleNamespace(checkpoint={
            'channel_values': {'messages': [HumanMessage(content='Olá', id='message-test')]},
        })

        for sender in (self.conversation.sender_id, self.conversation.participant_id):
            with self.subTest(sender=sender):
                self.checkpointer.get_tuple.reset_mock()
                response = self.client.get(self.url, params={
                    'sender_id': sender, 'checkpoint_id': 'checkpoint-test',
                })
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.json()['data'][0]['content'], 'Olá')
                self.checkpointer.get_tuple.assert_called_once_with({'configurable': {
                    'thread_id': self.conversation.thread_id, 'checkpoint_id': 'checkpoint-test',
                }})
