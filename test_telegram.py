import os
import httpx
import asyncio

async def test():
    token = "8474373827:AAHipwoPUcxAAfXXYk9FhSdhhpJOyXxu-CI"
    chat_id = "8225694399"
    url = f"https://api.telegram.org/bot{token}/sendMessage"
    payload = {"chat_id": chat_id, "text": "Python Httpx Test"}
    
    async with httpx.AsyncClient() as client:
        res = await client.post(url, json=payload)
        print(f"Status: {res.status_code}")
        print(f"Body: {res.text}")

if __name__ == "__main__":
    asyncio.run(test())
