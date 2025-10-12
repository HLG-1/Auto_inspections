from fastapi import APIRouter
from schemas import ChatMessageCreate, ChatMessageRead

router = APIRouter()

@router.post("/", response_model=ChatMessageRead)
def send_message(msg: ChatMessageCreate):
    # ...chatbot integration logic...
    return ChatMessageRead(id=1, response="Hello!", **msg.dict())
