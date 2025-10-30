from fastapi.param_functions import Form

from typing import Annotated


class LoginCredentialsRequestForm:
    def __init__(self, *, email: Annotated[str, Form()], password: Annotated[str, Form()]):
        self.email = email
        self.password = password
