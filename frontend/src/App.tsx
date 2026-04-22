import React, { useState } from 'react';
import './App.css';

function App() {
  // Состояние авторизации
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  
  // Формы
  const [showLogin, setShowLogin] = useState(true);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [error, setError] = useState('');
  
  // Данные пользователей (в памяти, не в браузере)
  const [users, setUsers] = useState([
    {
      id: 1,
      name: 'Анна',
      email: 'anna@test.com',
      password: '123',
      avatar: '👩'
    },
    {
      id: 2,
      name: 'Максим',
      email: 'max@test.com',
      password: '123',
      avatar: '👨'
    }
  ]);
  
  // Данные чатов для каждого пользователя (в памяти)
  const [userChats, setUserChats] = useState({
    1: [ // Чаты Анны
      { 
        id: 1, 
        name: 'Максим', 
        avatar: '👨',
        online: true,
        messages: [
          { id: 1, text: 'Привет! Как дела?', sender: 'Максим', time: '10:00', isMine: false }
        ] 
      },
      { 
        id: 2, 
        name: 'Команда', 
        avatar: '👥',
        online: true,
        messages: [
          { id: 1, text: 'Всем привет!', sender: 'Дима', time: '08:15', isMine: false }
        ] 
      }
    ],
    2: [ // Чаты Максима
      { 
        id: 1, 
        name: 'Анна', 
        avatar: '👩',
        online: true,
        messages: [
          { id: 1, text: 'Привет! Как дела?', sender: 'Анна', time: '10:00', isMine: false }
        ] 
      }
    ]
  });
  
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [messageText, setMessageText] = useState('');

  // Получаем чаты текущего пользователя
  const currentChats = currentUser ? (userChats[currentUser.id] || []) : [];
  const selectedChat = currentChats.find(chat => chat.id === selectedChatId);

  // Отправка сообщения
  const sendMessage = () => {
    if (messageText.trim() === '' || !selectedChat || !currentUser) return;
    
    const newMessage = {
      id: Date.now(),
      text: messageText,
      sender: currentUser.name,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isMine: true
    };
    
    // Обновляем чаты пользователя
    const updatedChats = currentChats.map(chat => 
      chat.id === selectedChatId 
        ? { ...chat, messages: [...chat.messages, newMessage] }
        : chat
    );
    
    setUserChats({
      ...userChats,
      [currentUser.id]: updatedChats
    });
    
    setMessageText('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') sendMessage();
  };

  // Регистрация
  const handleRegister = (e) => {
    e.preventDefault();
    setError('');
    
    if (!registerName || !registerEmail || !registerPassword) {
      setError('❌ Заполните все поля');
      return;
    }
    
    // Проверка на существующего пользователя
    if (users.find(u => u.email === registerEmail)) {
      setError('❌ Пользователь с таким email уже существует');
      return;
    }
    
    // Создаем нового пользователя
    const newUser = {
      id: Date.now(),
      name: registerName,
      email: registerEmail,
      password: registerPassword,
      avatar: ['👨', '👩', '🧑', '👤'][Math.floor(Math.random() * 4)]
    };
    
    // Добавляем пользователя
    setUsers([...users, newUser]);
    
    // Создаем дефолтные чаты для нового пользователя
    setUserChats({
      ...userChats,
      [newUser.id]: [
        { 
          id: 1, 
          name: 'Анна', 
          avatar: '👩',
          online: true,
          messages: [
            { id: 1, text: 'Привет! Добро пожаловать!', sender: 'Анна', time: '10:00', isMine: false }
          ] 
        },
        { 
          id: 2, 
          name: 'Максим', 
          avatar: '👨',
          online: false,
          messages: [
            { id: 1, text: 'Рады видеть тебя в чате!', sender: 'Максим', time: '09:30', isMine: false }
          ] 
        }
      ]
    });
    
    // Автоматически входим
    setCurrentUser(newUser);
    setIsLoggedIn(true);
    setSelectedChatId(1);
    setError('');
    
    // Очищаем форму
    setRegisterName('');
    setRegisterEmail('');
    setRegisterPassword('');
  };
  
  // Вход
  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    
    if (!loginEmail || !loginPassword) {
      setError('❌ Введите email и пароль');
      return;
    }
    
    const user = users.find(u => u.email === loginEmail && u.password === loginPassword);
    
    if (user) {
      setCurrentUser(user);
      setIsLoggedIn(true);
      // Выбираем первый чат
      const userChatsList = userChats[user.id] || [];
      if (userChatsList.length > 0) {
        setSelectedChatId(userChatsList[0].id);
      }
      setError('');
      setLoginEmail('');
      setLoginPassword('');
    } else {
      const emailExists = users.find(u => u.email === loginEmail);
      if (!emailExists) {
        setError('❌ Пользователь с таким email не найден');
      } else {
        setError('❌ Неверный пароль');
      }
    }
  };
  
  // Выход
  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setSelectedChatId(null);
  };

  // Если не авторизован - показываем форму
  if (!isLoggedIn) {
    return (
      <div className="auth-container">
        <div className="auth-box">
          <div className="auth-header">
            <h2>Мессенджер</h2>
            <p>Добро пожаловать!</p>
          </div>
          
          <div className="auth-tabs">
            <button 
              className={`auth-tab ${showLogin ? 'active' : ''}`}
              onClick={() => {setShowLogin(true); setError('');}}
            >
              Вход
            </button>
            <button 
              className={`auth-tab ${!showLogin ? 'active' : ''}`}
              onClick={() => {setShowLogin(false); setError('');}}
            >
              Регистрация
            </button>
          </div>
          
          {error && <div className="auth-error">{error}</div>}
          
          {showLogin ? (
            <form onSubmit={handleLogin} className="auth-form">
              <input
                type="email"
                placeholder="Email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Пароль"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
              />
              <button type="submit" className="auth-btn">Войти</button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="auth-form">
              <input
                type="text"
                placeholder="Имя"
                value={registerName}
                onChange={(e) => setRegisterName(e.target.value)}
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={registerEmail}
                onChange={(e) => setRegisterEmail(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Пароль"
                value={registerPassword}
                onChange={(e) => setRegisterPassword(e.target.value)}
                required
              />
              <button type="submit" className="auth-btn">Зарегистрироваться</button>
            </form>
          )}
          
          <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '12px', color: '#999' }}>
          </div>
        </div>
      </div>
    );
  }

  // Основной интерфейс чата
  return (
    <div className="app">
      <div className="container">
        {/* Боковая панель */}
        <div className="sidebar">
          <div className="sidebar-header">
            <div className="user-info">
              <div className="user-avatar">{currentUser?.avatar}</div>
              <div>
                <div className="user-name">{currentUser?.name}</div>
                <div className="user-email">{currentUser?.email}</div>
              </div>
            </div>
            <button onClick={handleLogout} className="logout-btn" title="Выйти">
              🚪
            </button>
          </div>
          
          <div className="search-bar">
            <input type="text" placeholder="Поиск чатов..." />
          </div>
          
          <div className="chats-list">
            {currentChats.map(chat => (
              <div 
                key={chat.id} 
                className={`chat-item ${selectedChatId === chat.id ? 'active' : ''}`}
                onClick={() => setSelectedChatId(chat.id)}
              >
                <div className="chat-avatar">
                  <span className="avatar-emoji">{chat.avatar}</span>
                  <span className={`online-status ${chat.online ? 'online' : 'offline'}`}></span>
                </div>
                <div className="chat-details">
                  <div className="chat-name">{chat.name}</div>
                  <div className="last-message">
                    {chat.messages[chat.messages.length - 1]?.text.slice(0, 30)}
                  </div>
                </div>
                <div className="chat-time">
                  {chat.messages[chat.messages.length - 1]?.time}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Область чата */}
        <div className="chat-container">
          <div className="chat-header">
            <div className="chat-header-info">
              <div className="header-avatar">{selectedChat?.avatar}</div>
              <div>
                <h3>{selectedChat?.name}</h3>
                <span className="online-text">
                  {selectedChat?.online ? 'В сети' : 'Был(а) недавно'}
                </span>
              </div>
            </div>
            <div className="header-actions">
              <button>📞</button>
              <button>📹</button>
              <button>ℹ️</button>
            </div>
          </div>

          <div className="messages-area">
            {selectedChat?.messages.map(message => (
              <div 
                key={message.id} 
                className={`message ${message.isMine ? 'message-sent' : 'message-received'}`}
              >
                {!message.isMine && (
                  <div className="message-avatar">{selectedChat.avatar}</div>
                )}
                <div className="message-content">
                  <div className="message-bubble">
                    {message.text}
                  </div>
                  <div className="message-time">{message.time}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="message-input-area">
            <button className="attach-btn">📎</button>
            <input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Введите сообщение..."
              className="message-input"
            />
            <button className="emoji-btn">😊</button>
            <button className="send-btn" onClick={sendMessage}>
              ➤
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;