
import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)

    this.state = {
      hasError: false,
    }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Application error:', error, info)
  }

  handleReset = () => {
    this.setState({ hasError: false })
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-stone-50 p-6">
          <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
            <h1 className="text-2xl font-bold text-stone-900">
              Something went wrong
            </h1>

            <p className="mt-3 text-sm text-stone-500">
              An unexpected error occurred. You can try
              reloading the application.
            </p>

            <button
              type="button"
              onClick={this.handleReset}
              className="mt-6 rounded-xl bg-emerald-800 px-6 py-3 text-white"
            >
              Reload Application
            </button>
          </div>
        </main>
      )
    }

    return this.props.children
  }
}
