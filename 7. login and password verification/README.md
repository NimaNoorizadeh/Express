Now that users can register, the next step is login.
The goal is:
POST /auth/login
with:
{
  "email": "ali@example.com",
  "password": "mypassword123"
}
The backend should verify that:
1. The user exists
2. The password is correct
and then return a successful response.

email + password
      ↓
find user by email
      ↓
user exists?
 ├── no → reject
 └── yes
      ↓
bcrypt.compare()
      ↓
password correct?
 ├── no → reject
 └── yes
      ↓
login successful

Add the login route


Two common authentication approaches
You'll commonly encounter:
Session-based authentication
login
 ↓
server creates session
 ↓
browser receives session cookie
 ↓
future requests include cookie
 ↓
server finds session
Token-based authentication
Often:
login
 ↓
server creates token
 ↓
client stores/sends token
 ↓
future requests contain token
 ↓
server verifies token
JWT is one common token format.