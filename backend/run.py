import uvicorn

if __name__ == "__main__":

    print("=" * 60)
    print("Stock Market Analysis Backend")
    print("=" * 60)

    print("Server Starting...")

    uvicorn.run(

        "app.main:app",

        host="127.0.0.1",

        port=8000,

        reload=True,

        log_level="info"

    )

    print("Server Closed")