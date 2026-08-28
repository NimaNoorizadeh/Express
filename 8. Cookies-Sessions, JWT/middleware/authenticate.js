import {
  sessions
} from "../auth/sessionStore.js";

export function authenticate(
  req,
  res,
  next
) {

  const sessionId = req.cookies.sessionId; //reads the cookie.

  if (!sessionId) {
    return res.status(401).json({
      message: "Authentication required"
    });
  }

  const session = sessions.get(sessionId);

  if (!session) {
    return res.status(401).json({
      message: "Invalid or expired session"
    });
  }

  req.userId = session.userId;

  next();
}