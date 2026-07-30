import traceback, sys
try:
    from app.api.auth import register, RegisterRequest
    req = RegisterRequest(name='Adith', email='adith99@gmail.com', password='adith1234', role='faculty')
    result = register(req)
    print('Success:', result)
except Exception as e:
    traceback.print_exc(file=sys.stdout)
    print("ERROR:", e)
