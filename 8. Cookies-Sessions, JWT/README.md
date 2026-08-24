Cookies, Sessions, and JWT
Now we solve the problem from the previous lesson:
After login succeeds, how does the backend recognize the same user on later requests?

HTTP is stateless, so we need some form of authentication state.
The three important concepts are:
Cookies
Sessions
JWT
They are related, but they are not the same thing.

Cookies
A cookie is a small piece of data that the browser stores and can automatically send with future requests.
Example:
Set-Cookie: sessionId=abc123
The browser stores:
sessionId=abc123
Then on later requests, it may automatically send:
Cookie: sessionId=abc123
So the flow is:
Login
  ↓
Server sends cookie
  ↓
Browser stores cookie
  ↓
Future request
  ↓
Browser sends cookie automatically
This makes cookies very useful for authentication.


Sessions
A session usually means the server stores authentication state.
Imagine login succeeds for user 5.
The server creates:
sessionId = abc123
and stores:
abc123
→ userId 5
somewhere on the server.
Then it sends the browser:
sessionId=abc123
as a cookie.
Future request:
GET /profile
Cookie: sessionId=abc123
The backend looks up:
abc123
and finds:
userId = 5
So it knows which user made the request.

Where is session data stored?
In simple examples, it might be stored in memory:
const sessions = new Map();
For example:
sessions.set("abc123", {
  userId: 5
});
But production applications often store sessions in something persistent/shared such as:
Redis
database
session store
Why?
Because memory disappears when the Node server restarts.
Also, if you have multiple backend servers, each server needs access to the same session information.


