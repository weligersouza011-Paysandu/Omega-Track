import { Component } from 'react';
import { encerrarSessao, lerSessao } from '../utils/sessao.js';

// Se uma tela quebrar, em vez de ficar em branco o app sai da conta e volta ao
// login. Sem sessao ou sem internet nao ha o que encerrar: so oferece recarregar.
export default class ProtecaoDeErro extends Component {
  state = { erro: false };

  static getDerivedStateFromError() {
    return { erro: true };
  }

  componentDidCatch() {
    if (!navigator.onLine || !lerSessao()) return;
    encerrarSessao();
    window.location.assign('/');
  }

  render() {
    if (!this.state.erro) return this.props.children;
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-sm font-semibold">Não foi possível carregar o aplicativo.</p>
        <button type="button" className="rounded-xl border px-4 py-2 text-sm font-bold" onClick={() => window.location.assign('/')}>
          Recarregar
        </button>
      </div>
    );
  }
}
