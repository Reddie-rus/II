import React, { useState, useEffect, useRef } from 'react';
import './App.css';

function App() {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [trainingData, setTrainingData] = useState([]);
  const [showTrainingModal, setShowTrainingModal] = useState(false);
  const [newTrainingQuestion, setNewTrainingQuestion] = useState('');
  const [newTrainingAnswer, setNewTrainingAnswer] = useState('');
  const messagesEndRef = useRef(null);

  const API_BASE = 'http://localhost:8000';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const response = await fetch(`${API_BASE}/all/messages/`);
      const data = await response.json();
      setMessages(data);
    } catch (error) {
      console.error('Ошибка загрузки сообщений:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;
    
    setIsLoading(true);
    try {
      const cultureKeywords = [
        'алабуга', 'корпоратив', 'культур', 'оэз', 
        'ценност', 'миссия', 'команда', 'правила', 'этика',
        'сотрудник', 'работа', 'процесс', 'управление'
      ];
      
      const isCultureQuestion = cultureKeywords.some(keyword => 
        newMessage.toLowerCase().includes(keyword)
      );
      
      const endpoint = isCultureQuestion ? 'enhanced-chat' : 'chat';
      
      const response = await fetch(`${API_BASE}/${endpoint}/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          message: newMessage,
          session_id: 'single-page-chat'
        }),
      });
      
      if (response.ok) {
        setNewMessage('');
        setTimeout(fetchMessages, 500);
      }
    } catch (error) {
      console.error('Ошибка отправки сообщения:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const clearAllMessages = async () => {
    try {
      const response = await fetch(`${API_BASE}/all/messages/`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setMessages([]);
      }
    } catch (error) {
      console.error('Ошибка удаления сообщений:', error);
    }
  };

  const fetchTrainingData = async () => {
    try {
      const response = await fetch(`${API_BASE}/training-data/`);
      const data = await response.json();
      setTrainingData(data);
    } catch (error) {
      console.error('Ошибка загрузки данных обучения:', error);
    }
  };

  const addTrainingData = async () => {
    if (!newTrainingQuestion.trim() || !newTrainingAnswer.trim()) return;
    
    try {
      const response = await fetch(`${API_BASE}/training-data/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          question: newTrainingQuestion,
          answer: newTrainingAnswer,
          question_type: 'corporate_culture'
        }),
      });
      
      if (response.ok) {
        setNewTrainingQuestion('');
        setNewTrainingAnswer('');
        setShowTrainingModal(false);
        fetchTrainingData();
        alert('Данные успешно добавлены в базу знаний!');
      }
    } catch (error) {
      console.error('Ошибка добавления данных обучения:', error);
      alert('Ошибка при добавлении данных');
    }
  };

  const deleteTrainingData = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/training-data/${id}/`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        fetchTrainingData();
        alert('Данные удалены из базы знаний');
      }
    } catch (error) {
      console.error('Ошибка удаления данных обучения:', error);
      alert('Ошибка при удалении данных');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  useEffect(() => {
    fetchMessages();
    fetchTrainingData();
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>КОРПОРАТИВНЫЙ ПОМОЩНИК</h1>
        <div className="header-buttons">
          <button 
            className="clear-btn"
            onClick={clearAllMessages}
            disabled={messages.length === 0}
          >
            Очистить чат
          </button>
          <button 
            className="training-btn"
            onClick={() => setShowTrainingModal(true)}
          >
            База знаний
          </button>
        </div>
      </header>

      {showTrainingModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>База знаний о корпоративной культуре ОЭЗ АЛАБУГА</h2>
            <div className="training-form">
              <h3>Добавить новое знание</h3>
              <textarea
                value={newTrainingQuestion}
                onChange={(e) => setNewTrainingQuestion(e.target.value)}
                placeholder="Вопрос о корпоративной культуре..."
                rows={2}
              />
              <textarea
                value={newTrainingAnswer}
                onChange={(e) => setNewTrainingAnswer(e.target.value)}
                placeholder="Ответ..."
                rows={3}
              />
              <button onClick={addTrainingData}>Добавить в базу знаний</button>
            </div>
            <div className="training-list">
              <h3>Текущая база знаний ({trainingData.length} записей)</h3>
              {trainingData.map((item) => (
                <div key={item.id} className="training-item">
                  <div className="training-question"><strong>В:</strong> {item.question}</div>
                  <div className="training-answer"><strong>О:</strong> {item.answer}</div>
                  <button 
                    onClick={() => deleteTrainingData(item.id)}
                    className="delete-training-btn"
                  >
                    Удалить
                  </button>
                </div>
              ))}
            </div>
            <button 
              onClick={() => setShowTrainingModal(false)}
              className="close-modal-btn"
            >
              Закрыть
            </button>
          </div>
        </div>
      )}

      <div className="chat-container">
        <div className="messages-container">
          {messages.length === 0 ? (
            <div className="empty-state">
              <p>Чат пуст. Начните общение!</p>
              <p>Задайте вопрос о корпоративной культуре ОЭЗ АЛАБУГА</p>
            </div>
          ) : (
            messages.map((message, index) => (
              <div 
                key={index} 
                className={`message ${message.is_user ? 'user-message' : 'assistant-message'}`}
              >
                <div className="message-content">
                  <div className="message-text">{message.content}</div>
                  <div className="message-time">
                    {new Date(message.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="input-container">
          <div className="input-wrapper">
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Введите ваше сообщение... (Напишите о корпоративной культуре ОЭЗ АЛАБУГА для использования базы знаний)"
              disabled={isLoading}
              rows={1}
            />
            <button 
              onClick={sendMessage} 
              disabled={isLoading || !newMessage.trim()}
              className="send-btn"
            >
              {isLoading ? '...' : '➤'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;