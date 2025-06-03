import React, { ReactNode, ErrorInfo, Component } from 'react';
// import useErrorLog from './Errorlog';
import useErrorLog from './ErrorLog';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ErrorUI from '../ErrorUI';
 
interface ErrorBoundaryProps {
  children: ReactNode;
  onError?: (
    error: Error,
    componentStack: string | null,
    errMessage: string | null,
  ) => void;
}
 
interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error | null;
  componentStack: string | null;
  errMessage: string | null;
  customerId: string | null;
  idSalon: string | null;
}
 
const withErrorLog = (WrappedComponent: React.ComponentType<any>) => {
  return (props: Omit<ErrorBoundaryProps, 'errorFun'>) => {
    const { errorFun } = useErrorLog();
    return <WrappedComponent {...props} errorFun={errorFun} />;
  };
};
 
class ErrorBoundary extends Component<
  ErrorBoundaryProps & {
    errorFun: (
      customerId: string | null,
      idSalon: string | null,
      componentStack: string | null,
      errMessage: string | null,
    ) => Promise<void>;
  },
  ErrorBoundaryState
> {
  constructor(
    props: ErrorBoundaryProps & {
      errorFun: (
        customerId: string | null,
        idSalon: string | null,
        componentStack: string | null,
        errMessage: string | null,
      ) => Promise<void>;
    },
  ) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      componentStack: null,
      errMessage: null,
      customerId: null,
      idSalon: null,
    };
  }
 
  static getDerivedStateFromError(error: Error) {
    console.error('An error occurred in a child component:', error);
    return { hasError: true, error };
  }
 
  async componentDidMount() {
    try {
      const customerId = await AsyncStorage.getItem('customerId');
      const idSalon = await AsyncStorage.getItem('salonId');
      this.setState({ customerId, idSalon });
    } catch (error) {
      console.error('Error fetching data from AsyncStorage:', error);
    }
  }
 
  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    if (this.props.onError) {
      this.props.onError(
        error,
        errorInfo.componentStack ?? null,
        error.message ?? null,
      );
    }

    this.setState(
      (prevState) => ({
        ...prevState,
        componentStack: errorInfo.componentStack ?? null,
        errMessage: error.message ?? null,
      }),
      () => {
        this.props.errorFun(
          this.state.customerId,
          this.state.idSalon,
          this.state.componentStack,
          this.state.errMessage,
        );
      }
    );
  }
 
  render() {
    const { hasError } = this.state;
 
    if (hasError) {
      console.log('An error occurred:', this.state.errMessage);
      return <ErrorUI />;
    }
 
    return this.props.children;
  }
}
 
const ErrorBoundaryWithErrorLog = withErrorLog(ErrorBoundary);
 
export default ErrorBoundaryWithErrorLog;
export { ErrorBoundaryWithErrorLog };