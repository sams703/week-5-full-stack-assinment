import { useEffect, useState } from 'react';
import { initSocket, getSocket } from '../socket/socket';

export default function useSocket({ token, username }) {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  useEffect(() => {
    const s = initSocket({ token, username });
    setSocket(s);

    s.on('connect', () => console.log('connected', s.id));
    s.on('users:online', (users) => setOnlineUsers(users));
    s.on('message:new', (msg) => {
      const ev = new CustomEvent('message:new', { detail: msg });
      window.dispatchEvent(ev);
    });

    return () => {
      s.disconnect();
    };
  }, [token, username]);

  return { socket, onlineUsers };
}
