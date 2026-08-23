The first goal is simple:
A user should be able to register with an email and password, and the backend should store the password safely.

The important rule is:
Never store plain-text passwords.
Bad:
password = "hello123"
Good:
password_hash = "$2b$12$..."
The database should store the hash, not the original password.

Create a users table
In PostgreSQL:

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL
);

What is hashing?
Hashing transforms data into another representation.
Very roughly:
"hello123"
     ↓
hash function
     ↓
"$2b$12$..."

The important property for passwords is:
You should not be able to simply reverse the hash to recover the original password.

This is different from encryption.

How login works if we can't decrypt the password
Excellent question.
Suppose registration stores a hash:
password entered:
hello123

database:
$2b$12$abc...
Later the user tries to log in with:
hello123
The backend doesn't decrypt the database value.
Instead it asks:
Does "hello123" match this stored hash?
A password hashing library performs that comparison.

Conceptually:
login password
      ↓
compare with stored hash
      ↓
true / false

Why not use a simple hash like SHA-256?
General-purpose hashing algorithms such as SHA-256 are intentionally very fast.
For passwords, fast is bad.
If an attacker gets a database of password hashes, they can try huge numbers of guesses quickly.
Password hashing algorithms are deliberately designed to be expensive.
Common choices include:
Argon2
bcrypt
scrypt
For our lessons, we'll use bcrypt because it clearly demonstrates the fundamentals and has excellent Node.js support.

Install bcrypt
Inside your backend project:
npm install bcrypt

What is a salt?
You will hear this term constantly with password hashing.
Imagine two users have the same password:
John:
password123

Sarah:
password123
Without a salt, a naive hashing system might produce identical hashes:
abc123
abc123
That exposes useful information to an attacker.
A salt is random data added during password hashing so identical passwords produce different hashes.
Conceptually:
password123 + random salt A
        ↓
hash A

password123 + random salt B
        ↓
hash B
So even though the original passwords are identical:
hash A ≠ hash B

What is 409 Conflict?
You've seen:
400
401
403
404
500
Another useful status is:
409 Conflict
It can be appropriate when the request conflicts with existing data.
For example:
Trying to register:
john@example.com

But:
john@example.com already exists
So:
409 Conflict
is a reasonable response.