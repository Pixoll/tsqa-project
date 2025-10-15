from fastapi.param_functions import Form

from typing import Annotated


class LoginCredentialsRequestForm:
    def __init__(self, *, username: Annotated[str, Form()], password: Annotated[str, Form()]):
        self.username = username
        self.password = password
