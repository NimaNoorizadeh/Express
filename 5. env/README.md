What is an environment variable?
An environment variable is a value stored outside your normal source code.
Examples:

PORT=5000
DB_USER=postgres
DB_PASSWORD=secret123
DB_NAME=employee_db

Your Node application can read these values through:
process.env

For example:
console.log(process.env.PORT);

What is .gitignore?
Suppose you later upload your backend project to GitHub.
You do not want to upload:
.env
because it contains secrets.
