import { JobForm } from './components/JobForm';
import { JobList } from './components/JobList';
import { JobDetail } from './components/JobDetail';
import './App.css';

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>URL Checker</h1>
      </header>
      <main className="app-main">
        <aside className="sidebar">
          <JobForm />
          <JobList />
        </aside>
        <section className="content">
          <JobDetail />
        </section>
      </main>
    </div>
  );
}

export default App;
