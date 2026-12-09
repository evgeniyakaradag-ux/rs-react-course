import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  // Этот метод автоматически ловит любую ошибку в дочерних компонентах
  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Перехвачена ошибка в ErrorBoundary:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div
          style={{ padding: '20px', border: '2px solid red', borderRadius: '8px', margin: '20px' }}
        >
          <h2>Что-то пошло не так 😔</h2>
          <p>{this.state.errorMessage || 'Произошла непредвиденная ошибка интерфейса.'}</p>
          <button type="button" onClick={this.handleReset}>
            Попробовать снова
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
