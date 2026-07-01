import json
import logging
import os
from datetime import datetime

from bson.objectid import ObjectId
from django.shortcuts import render
from pymongo import MongoClient
from pymongo.errors import PyMongoError
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

logger = logging.getLogger(__name__)

mongo_uri = 'mongodb://' + os.environ["MONGO_HOST"] + ':' + os.environ["MONGO_PORT"]
db = MongoClient(mongo_uri)['test_db']


def serialize_todo(todo):
    return {
        "id": str(todo["_id"]),
        "title": todo["title"],
        "timestamp": todo.get("timestamp", ""),
    }


class TodoListView(APIView):

    def get(self, request):
        try:
            todos_cursor = db.todos.find().sort("timestamp", 1)
            todos = [serialize_todo(todo) for todo in todos_cursor]
            return Response(todos, status=status.HTTP_200_OK)
        except PyMongoError as e:
            logger.error("Failed to fetch todos: %s", e)
            return Response(
                {"error": "Failed to fetch todos"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

    def post(self, request):
        title = request.data.get("title", "").strip()

        if not title:
            return Response(
                {"error": "Title is required and cannot be empty"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            todo_doc = {
                "title": title,
                "timestamp": datetime.utcnow().isoformat(),
            }
            result = db.todos.insert_one(todo_doc)
            todo_doc["_id"] = result.inserted_id
            return Response(
                serialize_todo(todo_doc),
                status=status.HTTP_201_CREATED,
            )
        except PyMongoError as e:
            logger.error("Failed to create todo: %s", e)
            return Response(
                {"error": "Failed to create todo"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
