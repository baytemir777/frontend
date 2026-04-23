import { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Login.css';

const Login = () => {
  const { login, register, user } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    let result;
    if (mode === 'login') {
      result = await login(email, password);
    } else {
      result = await register(email, password);
    }
    if (result.success) {
      navigate('/');
    } else {
      setError(result.error);
    }
  };

  if (user) {
    return (
      <div className="login-page">
        <div className="login-shell login-shell-compact">
          <p className="login-kicker">Аккаунт уже активен</p>
          <h1>Вы уже вошли в систему</h1>
          <p className="login-description">
            Текущий профиль: <strong>{user.email}</strong>
          </p>
          <button className="btn-login" onClick={() => navigate('/')}>
            Перейти на главную
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="login-page">
      <div className="login-shell">
        <div className="login-intro">
          <p className="login-kicker">QuickShow</p>
          <h1>{mode === 'login' ? 'Добро пожаловать обратно' : 'Создайте аккаунт и бронируйте быстрее'}</h1>
          <p className="login-description">
            {mode === 'login'
              ? 'Войдите, чтобы отслеживать билеты, любимые фильмы и быстрые бронирования.'
              : 'Регистрация займёт меньше минуты. После этого вы сможете покупать билеты в пару кликов.'}
          </p>

          <div className="login-highlights">
            <div className="highlight-card">
              <span>01</span>
              <p>Личные бронирования и быстрый доступ к сеансам.</p>
            </div>
            <div className="highlight-card">
              <span>02</span>
              <p>Удобная подборка премьер и фильмов, которые уже в прокате.</p>
            </div>
          </div>
        </div>

        <div className="login-box">
          <div className="mode-switch" role="tablist" aria-label="Выбор режима">
            <button
              type="button"
              className={mode === 'login' ? 'mode-btn active' : 'mode-btn'}
              onClick={() => setMode('login')}
            >
              Вход
            </button>
            <button
              type="button"
              className={mode === 'register' ? 'mode-btn active' : 'mode-btn'}
              onClick={() => setMode('register')}
            >
              Регистрация
            </button>
          </div>

          <h2>{mode === 'login' ? 'Вход в аккаунт' : 'Новый аккаунт'}</h2>
          <p className="form-subtitle">
            {mode === 'login'
              ? 'Введите email и пароль, чтобы продолжить.'
              : 'Укажите email и пароль, чтобы создать профиль.'}
          </p>

          {error && <p className="error">{error}</p>}

          <form onSubmit={handleSubmit}>
            <label className="input-group">
              <span>Email</span>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label className="input-group">
              <span>Пароль</span>
              <input
                type="password"
                placeholder="Введите пароль"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            <button type="submit" className="btn-login">
              {mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
            </button>
          </form>

          <p className="switch-text">
            {mode === 'login' ? 'Нет аккаунта?' : 'Уже есть аккаунт?'}
            <button
              type="button"
              className="btn-toggle"
              onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
            >
              {mode === 'login' ? 'Создать' : 'Войти'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
