import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:8000';

function App() {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');

  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
    setUploadMessage('');
  };

  const handleUpload = async () => {
    if (!file) {
      setUploadMessage('Please select a file first.');
      return;
    }
    setUploading(true);
    setUploadMessage('Uploading...');
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post(`${API_URL}/upload/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setUploadMessage(res.data.message);
    } catch (error) {
      setUploadMessage(error.response?.data?.detail || 'Upload failed.');
    } finally {
      setUploading(false);
      setFile(null);
      document.getElementById('file-input').value = ''; // Reset file input
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setResponse(null);

    try {
      const res = await axios.post(`${API_URL}/query/`, { query });
      setResponse(res.data);
    } catch (error) {
      console.error('Error fetching response:', error);
      setResponse({ answer: 'Sorry, something went wrong.', sources: [] });
    } finally {
      setLoading(false);
    }
  };

  const renderSource = (source) => {
    if (source.type === 'image') {
      return (
        <div className="source-image-container">
          <img src={`${API_URL}${source.content}`} alt={source.metadata.source} className="source-image" />
          <p>Source: {source.metadata.source}</p>
        </div>
      );
    }
    return <p className="source-text">"{source.content}"</p>;
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Multimodal RAG System</h1>
        <p>Smart India Hackathon MVP</p>
      </header>
      <main>
        <div className="card upload-card">
          <h2>1. Upload Documents</h2>
          <p>Upload text, PDF, DOCX, or image files to the knowledge base.</p>
          <input id="file-input" type="file" onChange={handleFileChange} accept=".txt,.png,.jpg,.jpeg,.pdf,.docx" />
          <button onClick={handleUpload} disabled={uploading || !file}>
            {uploading ? 'Uploading...' : 'Upload'}
          </button>
          {uploadMessage && <p className="upload-message">{uploadMessage}</p>}
        </div>

        <div className="card query-card">
          <h2>2. Ask a Question</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g., 'show me screenshots about the new feature'"
              disabled={loading}
            />
            <button type="submit" disabled={loading}>
              {loading ? 'Thinking...' : 'Ask'}
            </button>
          </form>
        </div>

        {loading && <div className="loader"></div>}

        {response && (
          <div className="card response-card">
            <h2>Answer</h2>
            <p className="answer-text">{response.answer}</p>
            {response.sources && response.sources.length > 0 && (
              <>
                <h3>Sources</h3>
                <div className="sources-grid">
                  {response.sources.map((source) => (
                    <div key={source.id} className="source-item">
                      {renderSource(source)}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
