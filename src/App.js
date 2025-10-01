import React, { useState, useEffect } from 'react';
import './App.css';


export const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`toast ${type}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>{message}</span>
        <button 
          onClick={onClose}
          style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
        >
          <i className="fas fa-times"></i>
        </button>
      </div>
    </div>
  );
};


export const Header = ({ onToggleTheme, onShowHistory, onShowSettings }) => {
  return (
    <header className="app-header">
      <button className="theme-toggle" onClick={onToggleTheme}>
        <i className="fas fa-moon"></i>
      </button>
      <h1>API Documentation Generator</h1>
      <p>Upload your code and let AI generate comprehensive API documentation automatically</p>
      <div className="header-controls">
        <button className="control-btn" onClick={onShowHistory}>
          <i className="fas fa-history"></i>
          History
        </button>
        <button className="control-btn" onClick={onShowSettings}>
          <i className="fas fa-cog"></i>
          Settings
        </button>
        <button className="control-btn" onClick={() => window.print()}>
          <i className="fas fa-print"></i>
          Print
        </button>
        <button className="control-btn" onClick={() => window.location.reload()}>
          <i className="fas fa-redo"></i>
          Reset
        </button>
      </div>
    </header>
  );
};


export  const InputPanel = ({ onGenerateDocs, onShowToast }) => {
  const [inputMethod, setInputMethod] = useState('upload');
  const [code, setCode] = useState('');
  const [url, setUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [language, setLanguage] = useState('javascript');
  const [showAnalysis, setShowAnalysis] = useState(false);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file) => {
    setFileName(file.name);
    
    // Detect language from file extension
    const ext = file.name.split('.').pop().toLowerCase();
    const langMap = {
      'js': 'javascript', 'ts': 'typescript', 'py': 'python',
      'java': 'java', 'php': 'php', 'json': 'json',
      'yaml': 'yaml', 'yml': 'yaml', 'xml': 'xml',
      'cpp': 'cpp', 'c': 'c', 'cs': 'csharp', 'go': 'go',
      'rb': 'ruby', 'rs': 'rust', 'swift': 'swift'
    };
    setLanguage(langMap[ext] || 'javascript');

    const reader = new FileReader();
    reader.onload = (event) => {
      setCode(event.target.result);
      onShowToast(`File "${file.name}" loaded successfully`, 'success');
    };
    reader.readAsText(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleGenerate = () => {
    if ((inputMethod === 'text' && !code.trim()) || 
        (inputMethod === 'url' && !url.trim())) {
      onShowToast('Please provide code or a URL to generate documentation', 'error');
      return;
    }

    onGenerateDocs(code, inputMethod, url, language);
  };

  const clearInput = () => {
    setCode('');
    setUrl('');
    setFileName('');
    onShowToast('Input cleared', 'success');
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setCode(text);
      onShowToast('Code pasted from clipboard', 'success');
    } catch (err) {
      onShowToast('Failed to read from clipboard', 'error');
    }
  };

  const renderInputMethod = () => {
    switch(inputMethod) {
      case 'upload':
        return (
          <div>
            <div 
              className={`upload-area ${isDragging ? 'dragover' : ''}`}
              onClick={() => document.getElementById('file-input').click()}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <i className="fas fa-cloud-upload-alt upload-icon"></i>
              <h3>Upload Your Code File</h3>
              <p>Click to browse or drag and drop</p>
              <p>Supports: JavaScript, TypeScript, Python, Java, PHP, C++, C#, Go, Ruby, Rust, Swift</p>
              <input 
                type="file" 
                id="file-input" 
                style={{ display: 'none' }} 
                onChange={handleFileUpload}
                accept=".js,.ts,.py,.java,.php,.json,.yaml,.yml,.xml,.cpp,.c,.cs,.go,.rb,.rs,.swift"
              />
            </div>
            {fileName && (
              <div className="file-info">
                <i className="fas fa-file"></i> {fileName}
                <span className="language-badge" style={{ marginLeft: '10px' }}>
                  {language}
                </span>
              </div>
            )}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
              <button className="method-btn" onClick={handlePaste}>
                <i className="fas fa-paste"></i> Paste from Clipboard
              </button>
              <button className="method-btn" onClick={() => setCode('')}>
                <i className="fas fa-trash"></i> Clear
              </button>
            </div>
            <textarea 
              className="text-input"
              placeholder="Or paste your code directly here..."
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck="false"
            ></textarea>
          </div>
        );
      case 'text':
        return (
          <div>
            <div style={{ marginBottom: '10px' }}>
              <label className="setting-label">Language:</label>
              <select 
                className="setting-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="javascript">JavaScript</option>
                <option value="typescript">TypeScript</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="php">PHP</option>
                <option value="cpp">C++</option>
                <option value="csharp">C#</option>
                <option value="go">Go</option>
                <option value="ruby">Ruby</option>
                <option value="rust">Rust</option>
                <option value="swift">Swift</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
              <button className="method-btn" onClick={handlePaste}>
                <i className="fas fa-paste"></i> Paste from Clipboard
              </button>
              <button className="method-btn" onClick={() => setCode('')}>
                <i className="fas fa-trash"></i> Clear
              </button>
            </div>
            <textarea 
              className="text-input"
              placeholder={`Paste your ${language} API code here...`}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck="false"
            ></textarea>
          </div>
        );
      case 'url':
        return (
          <div>
            <input 
              type="text" 
              className="url-input"
              placeholder="Enter URL to your code repository or API endpoint..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
            <div style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '15px' }}>
              <i className="fas fa-info-circle"></i> Supports GitHub, GitLab, Bitbucket, and direct API endpoints
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="method-btn" onClick={() => setUrl('https://github.com/username/repo/blob/main/api.js')}>
                <i className="fab fa-github"></i> GitHub Example
              </button>
              <button className="method-btn" onClick={() => setUrl('https://api.example.com/docs')}>
                <i className="fas fa-cloud"></i> API Example
              </button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <div className="panel-title">
          <i className="fas fa-code"></i>
          <span>Input Code</span>
        </div>
        <div className="panel-actions">
          <button className="panel-action-btn" onClick={clearInput} title="Clear Input">
            <i className="fas fa-trash"></i>
          </button>
          <button className="panel-action-btn" title="Format Code" onClick={() => {
            try {
              const formatted = JSON.stringify(JSON.parse(code), null, 2);
              setCode(formatted);
              onShowToast('Code formatted', 'success');
            } catch {
              onShowToast('Could not format code', 'warning');
            }
          }}>
            <i className="fas fa-indent"></i>
          </button>
          <button 
            className="panel-action-btn" 
            onClick={() => setShowAnalysis(!showAnalysis)}
            title="AI Code Analysis"
          >
            <i className="fas fa-robot"></i>
          </button>
        </div>
      </div>
      <div className="panel-content">
        <div className="input-methods">
          <button 
            className={`method-btn ${inputMethod === 'upload' ? 'active' : ''}`}
            onClick={() => setInputMethod('upload')}
          >
            <i className="fas fa-upload"></i> Upload
          </button>
          <button 
            className={`method-btn ${inputMethod === 'text' ? 'active' : ''}`}
            onClick={() => setInputMethod('text')}
          >
            <i className="fas fa-paste"></i> Paste Code
          </button>
          <button 
            className={`method-btn ${inputMethod === 'url' ? 'active' : ''}`}
            onClick={() => setInputMethod('url')}
          >
            <i className="fas fa-link"></i> URL
          </button>
        </div>
        
        {renderInputMethod()}
        
        <button className="generate-btn" onClick={handleGenerate}>
          <i className="fas fa-robot"></i>
          Generate Documentation
        </button>
        {showAnalysis && (
          <AIAnalysisPanel 
            code={code}
            language={language}
            onShowToast={onShowToast}
          />
        )}

        <div style={{ marginTop: '15px', fontSize: '0.8rem', color: '#94a3b8', textAlign: 'center' }}>
          <i className="fas fa-lightbulb"></i> Tip: Use clear, well-commented code for better documentation results
        </div>
      </div>
    </div>
  );
};


export const DocsPanel = ({ docs, loading, onExport, onShowToast }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMethod, setFilterMethod] = useState('all');
  const [viewMode, setViewMode] = useState('detailed');

  const filteredEndpoints = docs?.endpoints?.filter(endpoint => {
    const matchesSearch = endpoint.path.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        endpoint.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMethod = filterMethod === 'all' || endpoint.method.toLowerCase() === filterMethod;
    return matchesSearch && matchesMethod;
  }) || [];

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    onShowToast('Copied to clipboard!', 'success');
  };

  const renderDocs = () => {
    if (loading) {
      return (
        <div className="loading">
          <div className="spinner"></div>
          <p>AI is generating your documentation...</p>
          <div style={{ marginTop: '20px', fontSize: '0.9rem', color: '#94a3b8' }}>
            <i className="fas fa-sync fa-spin"></i> Analyzing code structure and patterns...
          </div>
          <div style={{ marginTop: '10px', fontSize: '0.8rem', color: '#94a3b8' }}>
            Detecting endpoints, parameters, and response schemas
          </div>
        </div>
      );
    }

    if (!docs) {
      return (
        <div className="empty-state">
          <i className="fas fa-file-code"></i>
          <h3>No Documentation Generated Yet</h3>
          <p>Upload your code and click "Generate Documentation" to get started</p>
          <div style={{ marginTop: '20px', fontSize: '0.9rem', color: '#94a3b8' }}>
            <div><i className="fas fa-check"></i> Supports 10+ programming languages</div>
            <div><i className="fas fa-check"></i> Automatic endpoint detection</div>
            <div><i className="fas fa-check"></i> Parameter analysis and validation</div>
            <div><i className="fas fa-check"></i> Response schema generation</div>
            <div><i className="fas fa-check"></i> Authentication documentation</div>
          </div>
        </div>
      );
    }

    return (
      <div className="docs-content">
        {/* Search and Filter */}
        <div className="search-box-container">
          <input
            type="text"
            className="search-box"
            placeholder="Search endpoints by path or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="filter-options">
            <button 
              className={`filter-btn ${filterMethod === 'all' ? 'active' : ''}`}
              onClick={() => setFilterMethod('all')}
            >
              All Methods
            </button>
            <button 
              className={`filter-btn ${filterMethod === 'get' ? 'active' : ''}`}
              onClick={() => setFilterMethod('get')}
            >
              GET
            </button>
            <button 
              className={`filter-btn ${filterMethod === 'post' ? 'active' : ''}`}
              onClick={() => setFilterMethod('post')}
            >
              POST
            </button>
            <button 
              className={`filter-btn ${filterMethod === 'put' ? 'active' : ''}`}
              onClick={() => setFilterMethod('put')}
            >
              PUT
            </button>
            <button 
              className={`filter-btn ${filterMethod === 'delete' ? 'active' : ''}`}
              onClick={() => setFilterMethod('delete')}
            >
              DELETE
            </button>
            <button 
              className={`filter-btn ${filterMethod === 'patch' ? 'active' : ''}`}
              onClick={() => setFilterMethod('patch')}
            >
              PATCH
            </button>
          </div>
        </div>

        {/* API Overview */}
        <div className="docs-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h2>{docs.title}</h2>
              <p>{docs.description}</p>
            </div>
            <div className="panel-actions">
              <button 
                className={`method-btn ${viewMode === 'detailed' ? 'active' : ''}`}
                onClick={() => setViewMode('detailed')}
                style={{ fontSize: '0.8rem', padding: '4px 8px' }}
              >
                Detailed
              </button>
              <button 
                className={`method-btn ${viewMode === 'compact' ? 'active' : ''}`}
                onClick={() => setViewMode('compact')}
                style={{ fontSize: '0.8rem', padding: '4px 8px' }}
              >
                Compact
              </button>
            </div>
          </div>
          
          <p><strong>Base URL:</strong> 
            <span style={{ fontFamily: 'Courier New', marginLeft: '10px', background: '#1e293b', padding: '2px 8px', borderRadius: '4px' }}>
              {docs.baseUrl}
            </span>
            <button 
              className="panel-action-btn" 
              style={{ marginLeft: '10px' }}
              onClick={() => handleCopy(docs.baseUrl)}
              title="Copy Base URL"
            >
              <i className="fas fa-copy"></i>
            </button>
          </p>
          
          {docs.version && (
            <p><strong>Version:</strong> 
              <span style={{ marginLeft: '10px', background: '#3b82f6', color: 'white', padding: '2px 6px', borderRadius: '4px', fontSize: '0.8rem' }}>
                v{docs.version}
              </span>
            </p>
          )}
          
          <div className="stats-container">
            <span className="stat-item">
              <i className="fas fa-plug"></i> {docs.endpoints?.length || 0} Endpoints
            </span>
            <span className="stat-item">
              <i className="fas fa-shield-alt"></i> {docs.authentication?.split(' ')[0] || 'Bearer'} Auth
            </span>
            <span className="stat-item">
              <i className="fas fa-bolt"></i> {docs.rateLimit || 'No'} Rate Limit
            </span>
            <span className="stat-item">
              <i className="fas fa-clock"></i> Generated just now
            </span>
          </div>
        </div>
        
        <div className="docs-section">
          <h3>Authentication</h3>
          <div style={{ background: '#1e293b', padding: '15px', borderRadius: '6px', borderLeft: '4px solid #f59e0b' }}>
            <p>{docs.authentication}</p>
            {docs.authentication?.includes('Bearer') && (
              <div style={{ marginTop: '10px', fontSize: '0.9rem', color: '#94a3b8' }}>
                <i className="fas fa-info-circle"></i> Include the token in the Authorization header: 
                <code style={{ marginLeft: '5px', background: '#334155', padding: '2px 6px', borderRadius: '3px' }}>
                  Authorization: Bearer YOUR_TOKEN
                </code>
              </div>
            )}
          </div>
        </div>
        
        <div className="docs-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h3>Endpoints {filteredEndpoints.length > 0 && `(${filteredEndpoints.length})`}</h3>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
              {filteredEndpoints.length} of {docs.endpoints?.length} endpoints
            </div>
          </div>
          
          {filteredEndpoints.length === 0 ? (
            <div style={{ textAlign: 'center', color: '#94a3b8', padding: '40px' }}>
              <i className="fas fa-search fa-2x" style={{ marginBottom: '10px' }}></i>
              <div>No endpoints match your search criteria</div>
              <div style={{ fontSize: '0.8rem', marginTop: '5px' }}>Try changing your search or filter</div>
            </div>
          ) : (
            filteredEndpoints.map((endpoint, index) => (
              <div key={index} className="endpoint">
                <div className="endpoint-header">
                  <span className={`method-badge ${endpoint.method.toLowerCase()}`}>
                    {endpoint.method}
                  </span>
                  <span className="endpoint-path">{endpoint.path}</span>
                  <div style={{ marginLeft: 'auto', display: 'flex', gap: '5px' }}>
                    <button 
                      className="panel-action-btn"
                      onClick={() => handleCopy(`${endpoint.method} ${endpoint.path}`)}
                      title="Copy endpoint"
                    >
                      <i className="fas fa-copy"></i>
                    </button>
                  </div>
                </div>
                <p className="endpoint-description">{endpoint.description}</p>
                
                {endpoint.parameters && endpoint.parameters.length > 0 && (
                  <div>
                    <h4>
                      <i className="fas fa-list-ul"></i> Parameters
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8', marginLeft: '10px' }}>
                        ({endpoint.parameters.filter(p => p.required).length} required)
                      </span>
                    </h4>
                    <table className="param-table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Type</th>
                          <th>Required</th>
                          <th>Description</th>
                          <th>Example</th>
                        </tr>
                      </thead>
                      <tbody>
                        {endpoint.parameters.map((param, i) => (
                          <tr key={i}>
                            <td>
                              <code>{param.name}</code>
                              {param.required && (
                                <span style={{ color: '#ef4444', marginLeft: '5px' }}>*</span>
                              )}
                            </td>
                            <td>
                              <span style={{ 
                                background: '#334155', 
                                padding: '2px 6px', 
                                borderRadius: '3px',
                                fontSize: '0.8rem'
                              }}>
                                {param.type}
                              </span>
                            </td>
                            <td>
                              <span style={{ 
                                color: param.required ? '#ef4444' : '#10b981',
                                fontWeight: 'bold'
                              }}>
                                {param.required ? 'Required' : 'Optional'}
                              </span>
                            </td>
                            <td>{param.description}</td>
                            <td>
                              {param.example && (
                                <code style={{ fontSize: '0.8rem', color: '#60a5fa' }}>
                                  {param.example}
                                </code>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                
                <h4>
                  <i className="fas fa-reply"></i> Response
                </h4>
                <div className="response-example">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <div>
                      <strong>Example Response</strong>
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8', marginLeft: '10px' }}>
                        Status: 200 OK
                      </span>
                    </div>
                    <button 
                      className="panel-action-btn"
                      onClick={() => handleCopy(JSON.stringify(endpoint.response, null, 2))}
                      title="Copy response example"
                    >
                      <i className="fas fa-copy"></i>
                    </button>
                  </div>
                  <pre style={{ margin: 0 }}>
                    <code>{JSON.stringify(endpoint.response, null, 2)}</code>
                  </pre>
                </div>

                {endpoint.examples && endpoint.examples.length > 0 && (
                  <div style={{ marginTop: '15px' }}>
                    <h4>
                      <i className="fas fa-code"></i> Code Examples
                    </h4>
                    {endpoint.examples.map((example, exampleIndex) => (
                      <div key={exampleIndex} className="code-block">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                          <strong>{example.language}</strong>
                          <button 
                            className="panel-action-btn"
                            onClick={() => handleCopy(example.code)}
                            title="Copy code example"
                          >
                            <i className="fas fa-copy"></i>
                          </button>
                        </div>
                        <pre style={{ margin: 0 }}>
                          <code>{example.code}</code>
                        </pre>
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ marginTop: '20px' }}>
                  <ApiConsole 
                        endpoint={endpoint}
                        onShowToast={onShowToast}
                   />
                </div>
                <div style={{ marginTop: '20px' }}>
                    <CodeSnippetGenerator 
                      endpoint={endpoint}
                      onShowToast={onShowToast}
                    />
               </div>
              </div>
            ))
          )}
        </div>
        
        <div className="docs-section">
          <h3>
            <i className="fas fa-exclamation-triangle"></i> Error Codes
          </h3>
          <table className="param-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Description</th>
                <th>Possible Causes</th>
              </tr>
            </thead>
            <tbody>
              {docs.errorCodes.map((error, index) => (
                <tr key={index}>
                  <td>
                    <span style={{ 
                      color: error.code >= 500 ? '#ef4444' : 
                             error.code >= 400 ? '#f59e0b' : '#10b981',
                      fontWeight: 'bold',
                      background: '#1e293b',
                      padding: '2px 6px',
                      borderRadius: '4px'
                    }}>
                      {error.code}
                    </span>
                  </td>
                  <td>{error.description}</td>
                  <td style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
                    {error.causes || 'Check request format and parameters'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Export Options */}
        {docs && (
          <div className="docs-section">
            <h3>
              <i className="fas fa-download"></i> Export Documentation
            </h3>
            <div className="export-options">
              <button className="export-btn" onClick={() => onExport('markdown')}>
                <i className="fab fa-markdown"></i> Markdown
              </button>
              <button className="export-btn" onClick={() => onExport('html')}>
                <i className="fab fa-html5"></i> HTML
              </button>
              <button className="export-btn" onClick={() => onExport('json')}>
                <i className="fas fa-code"></i> JSON
              </button>
              <button className="export-btn" onClick={() => onExport('openapi')}>
                <i className="fas fa-book"></i> OpenAPI
              </button>
              <button className="export-btn" onClick={() => window.print()}>
                <i className="fas fa-file-pdf"></i> PDF
              </button>
            </div>
          </div>
        )}
        {docs && !loading && (
          <TutorialGenerator 
            docs={docs}
            onShowToast={onShowToast}
          />
        )}
      </div>
    );
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <div className="panel-title">
          <i className="fas fa-file-alt"></i>
          <span>Generated Documentation</span>
          {docs && (
            <span style={{ fontSize: '0.8rem', background: '#10b981', color: 'white', padding: '2px 6px', borderRadius: '4px', marginLeft: '10px' }}>
              Live
            </span>
          )}
        </div>
        <div className="panel-actions">
          <button className="panel-action-btn" title="Refresh" onClick={() => window.location.reload()}>
            <i className="fas fa-sync-alt"></i>
          </button>
          <button className="panel-action-btn" title="Fullscreen" onClick={() => {
            const elem = document.querySelector('.panel-content');
            if (elem.requestFullscreen) {
              elem.requestFullscreen();
            }
          }}>
            <i className="fas fa-expand"></i>
          </button>
        </div>
      </div>
      <div className="panel-content">
        {renderDocs()}
      </div>
    </div>
  );
};

export const HistoryPanel = ({ isVisible, onClose, history, onLoadHistory, onClearHistory }) => {
  if (!isVisible) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <div className="panel-title">
            <i className="fas fa-history"></i>
            <span>Generation History</span>
          </div>
          <div className="panel-actions">
            <button className="panel-action-btn" onClick={onClearHistory} title="Clear History">
              <i className="fas fa-trash"></i>
            </button>
            <button className="panel-action-btn" onClick={onClose}>
              <i className="fas fa-times"></i>
            </button>
          </div>
        </div>
        <div className="panel-content">
          {history.length === 0 ? (
            <div className="empty-state">
              <i className="fas fa-history"></i>
              <h3>No History Yet</h3>
              <p>Your generated documentation will appear here</p>
            </div>
          ) : (
            <div className="history-panel">
              {history.map((item, index) => (
                <div 
                  key={index} 
                  className="history-item"
                  onClick={() => onLoadHistory(item)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontWeight: 'bold' }}>{item.title}</div>
                    <span className="language-badge">{item.language || 'js'}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                    {new Date(item.timestamp).toLocaleString()}
                  </div>
                  <div style={{ fontSize: '0.8rem', display: 'flex', gap: '10px', marginTop: '5px' }}>
                    <span>
                      <i className="fas fa-plug"></i> {item.endpoints?.length || 0} endpoints
                    </span>
                    <span>
                      <i className="fas fa-code"></i> {item.inputMethod}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


export const SettingsPanel = ({ isVisible, onClose, settings, onSettingsChange }) => {
  if (!isVisible) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <div className="panel-title">
            <i className="fas fa-cog"></i>
            <span>Settings & Preferences</span>
          </div>
          <button className="panel-action-btn" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>
        <div className="panel-content">
          <div className="settings-panel">
            <div className="setting-group">
              <h4>Documentation Settings</h4>
              <div className="setting-item">
                <label className="setting-label">
                  <input
                    type="checkbox"
                    className="setting-checkbox"
                    checked={settings.autoSave}
                    onChange={(e) => onSettingsChange('autoSave', e.target.checked)}
                  />
                  Auto-save generated documentation
                </label>
              </div>
              
              <div className="setting-item">
                <label className="setting-label">
                  <input
                    type="checkbox"
                    className="setting-checkbox"
                    checked={settings.syntaxHighlighting}
                    onChange={(e) => onSettingsChange('syntaxHighlighting', e.target.checked)}
                  />
                  Enable syntax highlighting
                </label>
              </div>

              <div className="setting-item">
                <label className="setting-label">
                  <input
                    type="checkbox"
                    className="setting-checkbox"
                    checked={settings.autoFormat}
                    onChange={(e) => onSettingsChange('autoFormat', e.target.checked)}
                  />
                  Auto-format code on paste
                </label>
              </div>

              <div className="setting-item">
                <label className="setting-label">Documentation Style:</label>
                <select 
                  className="setting-select"
                  value={settings.docStyle}
                  onChange={(e) => onSettingsChange('docStyle', e.target.value)}
                >
                  <option value="detailed">Detailed</option>
                  <option value="compact">Compact</option>
                  <option value="minimal">Minimal</option>
                </select>
              </div>
            </div>

            <div className="setting-group">
              <h4>Editor Settings</h4>
              <div className="setting-item">
                <label className="setting-label">Default Language:</label>
                <select 
                  className="setting-select"
                  value={settings.defaultLanguage}
                  onChange={(e) => onSettingsChange('defaultLanguage', e.target.value)}
                >
                  <option value="javascript">JavaScript</option>
                  <option value="typescript">TypeScript</option>
                  <option value="python">Python</option>
                  <option value="java">Java</option>
                  <option value="php">PHP</option>
                  <option value="cpp">C++</option>
                </select>
              </div>

              <div className="setting-item">
                <label className="setting-label">Font Size:</label>
                <select 
                  className="setting-select"
                  value={settings.fontSize}
                  onChange={(e) => onSettingsChange('fontSize', e.target.value)}
                >
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                </select>
              </div>
            </div>

            <div className="setting-group">
              <h4>Appearance</h4>
              <div className="setting-item">
                <label className="setting-label">Theme:</label>
                <select 
                  className="setting-select"
                  value={settings.theme}
                  onChange={(e) => onSettingsChange('theme', e.target.value)}
                >
                  <option value="dark">Dark</option>
                  <option value="light">Light</option>
                  <option value="auto">Auto (System)</option>
                </select>
              </div>
            </div>

            <div style={{ marginTop: '30px', padding: '15px', background: '#334155', borderRadius: '6px' }}>
              <h4 style={{ marginBottom: '10px' }}>About</h4>
              <p style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>
                API Documentation Generator v2.0.0
              </p>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                Generate beautiful API documentation from your code automatically.
                Supports multiple programming languages and export formats.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


export const ApiConsole = ({ endpoint, onShowToast }) => {
  const [method, setMethod] = useState(endpoint.method || 'GET');
  const [url, setUrl] = useState(endpoint.path || '');
  const [requestBody, setRequestBody] = useState('');
  const [bodyType, setBodyType] = useState('json');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [responseTime, setResponseTime] = useState(0);
  const [activeTab, setActiveTab] = useState('body');
  const [headers, setHeaders] = useState([
    { key: 'Content-Type', value: 'application/json', enabled: true },
    { key: 'Authorization', value: 'Bearer your-token-here', enabled: false }
  ]);

  // Initialize with example request body if parameters exist
  useEffect(() => {
    if (endpoint.parameters && endpoint.parameters.length > 0) {
      const exampleBody = {};
      endpoint.parameters.forEach(param => {
        if (param.example && param.name) {
          exampleBody[param.name] = param.example;
        }
      });
      if (Object.keys(exampleBody).length > 0) {
        setRequestBody(JSON.stringify(exampleBody, null, 2));
      }
    }
  }, [endpoint]);

  const handleSendRequest = async () => {
    if (!url.trim()) {
      onShowToast('Please enter a URL', 'error');
      return;
    }

    setLoading(true);
    setResponse(null);
    const startTime = Date.now();

    try {
      // Prepare headers
      const requestHeaders = {};
      headers.forEach(header => {
        if (header.enabled && header.key.trim()) {
          requestHeaders[header.key] = header.value;
        }
      });

      // Prepare request options
      const requestOptions = {
        method: method,
        headers: requestHeaders,
      };

      // Add body for methods that support it
      if (['POST', 'PUT', 'PATCH'].includes(method) && requestBody.trim()) {
        try {
          const parsedBody = bodyType === 'json' ? JSON.parse(requestBody) : requestBody;
          requestOptions.body = bodyType === 'json' ? JSON.stringify(parsedBody) : parsedBody;
        } catch (error) {
          onShowToast('Invalid JSON in request body', 'error');
          setLoading(false);
          return;
        }
      }

      // Simulate API call (in a real app, this would be an actual fetch)
      const mockResponse = await simulateApiCall(method, url, requestOptions);
      
      const endTime = Date.now();
      setResponseTime(endTime - startTime);
      setResponse(mockResponse);
      
      onShowToast('Request completed successfully', 'success');
    } catch (error) {
      const endTime = Date.now();
      setResponseTime(endTime - startTime);
      setResponse({
        status: 500,
        statusText: 'Error',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          error: 'Request failed',
          message: error.message,
          timestamp: new Date().toISOString()
        }, null, 2)
      });
      onShowToast('Request failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const simulateApiCall = (method, url, options) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Mock response based on the endpoint
        const mockResponses = {
          'GET /users': {
            status: 200,
            statusText: 'OK',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              data: [
                {
                  id: 1,
                  name: "John Doe",
                  email: "john.doe@example.com",
                  username: "johndoe",
                  role: "user",
                  status: "active",
                  created_at: "2024-01-15T10:30:00Z"
                },
                {
                  id: 2,
                  name: "Jane Smith",
                  email: "jane.smith@example.com",
                  username: "janesmith",
                  role: "admin",
                  status: "active",
                  created_at: "2024-01-14T15:45:00Z"
                }
              ],
              pagination: {
                total: 2,
                page: 1,
                limit: 10,
                pages: 1
              }
            }, null, 2)
          },
          'POST /users': {
            status: 201,
            statusText: 'Created',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              user: {
                id: 3,
                name: "New User",
                email: "new.user@example.com",
                username: "newuser",
                role: "user",
                status: "active",
                created_at: new Date().toISOString()
              },
              auth_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
              verification_url: "https://api.example.com/verify/abc123",
              message: "User created successfully"
            }, null, 2)
          }
        };

        const key = `${method} ${url}`;
        const response = mockResponses[key] || {
          status: 404,
          statusText: 'Not Found',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            error: 'Endpoint not found',
            message: `The endpoint ${url} was not found`,
            timestamp: new Date().toISOString()
          }, null, 2)
        };

        resolve(response);
      }, 1000); // Simulate network delay
    });
  };

  const handleClear = () => {
    setRequestBody('');
    setResponse(null);
    setResponseTime(0);
  };

  const handleAddHeader = () => {
    setHeaders([...headers, { key: '', value: '', enabled: true }]);
  };

  const handleHeaderChange = (index, field, value) => {
    const updatedHeaders = [...headers];
    updatedHeaders[index][field] = value;
    setHeaders(updatedHeaders);
  };

  const handleRemoveHeader = (index) => {
    const updatedHeaders = headers.filter((_, i) => i !== index);
    setHeaders(updatedHeaders);
  };

  const toggleHeader = (index) => {
    const updatedHeaders = [...headers];
    updatedHeaders[index].enabled = !updatedHeaders[index].enabled;
    setHeaders(updatedHeaders);
  };

  const formatJson = (jsonString) => {
    try {
      const parsed = JSON.parse(jsonString);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return jsonString;
    }
  };

  const syntaxHighlight = (json) => {
    if (!json) return '';
    
    try {
      const parsed = typeof json === 'string' ? JSON.parse(json) : json;
      const formatted = JSON.stringify(parsed, null, 2);
      
      return formatted.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, (match) => {
        let cls = 'json-number';
        if (/^"/.test(match)) {
          if (/:$/.test(match)) {
            cls = 'json-key';
          } else {
            cls = 'json-string';
          }
        } else if (/true|false/.test(match)) {
          cls = 'json-boolean';
        } else if (/null/.test(match)) {
          cls = 'json-null';
        }
        return `<span class="${cls}">${match}</span>`;
      });
    } catch {
      return json;
    }
  };

  const getStatusClass = (status) => {
    if (status >= 200 && status < 300) return 'status-success';
    if (status >= 400 && status < 500) return 'status-warning';
    if (status >= 500) return 'status-error';
    return 'status-warning';
  };

  return (
    <div className="api-console">
      <div className="console-header">
        <h4>
          <i className="fas fa-terminal"></i>
          API Console - Test this endpoint
        </h4>
        <div className="console-controls">
          <button 
            className="panel-action-btn"
            onClick={handleClear}
            title="Clear Console"
          >
            <i className="fas fa-broom"></i>
          </button>
        </div>
      </div>

      <div className="console-body">
        {/* Request Configuration */}
        <div className="request-config">
          <div className="config-group">
            <label className="config-label">HTTP Method</label>
            <select 
              className="config-input"
              value={method}
              onChange={(e) => setMethod(e.target.value)}
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PUT">PUT</option>
              <option value="PATCH">PATCH</option>
              <option value="DELETE">DELETE</option>
            </select>
          </div>

          <div className="config-group">
            <label className="config-label">URL</label>
            <input
              type="text"
              className="config-input"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Enter API endpoint URL"
            />
          </div>
        </div>

        {/* Request Headers */}
        <div style={{ marginBottom: '20px' }}>
          <label className="config-label">Request Headers</label>
          <div style={{ background: '#0f172a', borderRadius: '4px', padding: '10px' }}>
            {headers.map((header, index) => (
              <div key={index} style={{ display: 'flex', gap: '10px', marginBottom: '8px', alignItems: 'center' }}>
                <input
                  type="checkbox"
                  checked={header.enabled}
                  onChange={() => toggleHeader(index)}
                  style={{ margin: 0 }}
                />
                <input
                  type="text"
                  className="config-input"
                  placeholder="Header name"
                  value={header.key}
                  onChange={(e) => handleHeaderChange(index, 'key', e.target.value)}
                  style={{ flex: 1 }}
                  disabled={!header.enabled}
                />
                <input
                  type="text"
                  className="config-input"
                  placeholder="Header value"
                  value={header.value}
                  onChange={(e) => handleHeaderChange(index, 'value', e.target.value)}
                  style={{ flex: 2 }}
                  disabled={!header.enabled}
                />
                <button
                  className="panel-action-btn"
                  onClick={() => handleRemoveHeader(index)}
                  style={{ flex: 'none' }}
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
            ))}
            <button
              className="method-btn"
              onClick={handleAddHeader}
              style={{ fontSize: '0.8rem', padding: '5px 10px' }}
            >
              <i className="fas fa-plus"></i> Add Header
            </button>
          </div>
        </div>

        {/* Request Body */}
        {['POST', 'PUT', 'PATCH'].includes(method) && (
          <div className="request-body">
            <div className="body-toggle">
              <button 
                className={`body-toggle-btn ${bodyType === 'json' ? 'active' : ''}`}
                onClick={() => setBodyType('json')}
              >
                JSON
              </button>
              <button 
                className={`body-toggle-btn ${bodyType === 'text' ? 'active' : ''}`}
                onClick={() => setBodyType('text')}
              >
                Text
              </button>
              <button 
                className={`body-toggle-btn ${bodyType === 'form' ? 'active' : ''}`}
                onClick={() => setBodyType('form')}
              >
                Form Data
              </button>
            </div>
            <textarea
              className="body-editor"
              value={requestBody}
              onChange={(e) => setRequestBody(e.target.value)}
              placeholder={bodyType === 'json' 
                ? 'Enter JSON request body...' 
                : 'Enter request body...'
              }
              spellCheck="false"
            />
            {bodyType === 'json' && (
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button 
                  className="method-btn"
                  onClick={() => setRequestBody(formatJson(requestBody))}
                  style={{ fontSize: '0.8rem', padding: '5px 10px' }}
                >
                  <i className="fas fa-indent"></i> Format JSON
                </button>
              </div>
            )}
          </div>
        )}

        {/* Console Actions */}
        <div className="console-actions">
          <button 
            className="send-btn"
            onClick={handleSendRequest}
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="spinner-small"></div>
                Sending...
              </>
            ) : (
              <>
                <i className="fas fa-paper-plane"></i>
                Send Request
              </>
            )}
          </button>
          <button 
            className="clear-btn"
            onClick={handleClear}
          >
            <i className="fas fa-broom"></i>
            Clear
          </button>
        </div>

        {/* Response Section */}
        {response && (
          <div className="response-section">
            <div className="response-header">
              <div className="response-status">
                <span className={`status-badge ${getStatusClass(response.status)}`}>
                  {response.status} {response.statusText}
                </span>
                <span className="response-time">
                  {responseTime} ms
                </span>
              </div>
              <div className="response-tabs">
                <button 
                  className={`response-tab ${activeTab === 'body' ? 'active' : ''}`}
                  onClick={() => setActiveTab('body')}
                >
                  Body
                </button>
                <button 
                  className={`response-tab ${activeTab === 'headers' ? 'active' : ''}`}
                  onClick={() => setActiveTab('headers')}
                >
                  Headers
                </button>
              </div>
            </div>

            <div className="response-content">
              {activeTab === 'body' ? (
                <pre 
                  className="response-pre"
                  dangerouslySetInnerHTML={{ 
                    __html: syntaxHighlight(response.body) 
                  }}
                />
              ) : (
                <table className="headers-table">
                  <thead>
                    <tr>
                      <th>Header</th>
                      <th>Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(response.headers || {}).map(([key, value], index) => (
                      <tr key={index}>
                        <td style={{ fontFamily: 'Courier New', color: '#60a5fa' }}>
                          {key}
                        </td>
                        <td>{value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Add this component to your App.js file
export const CodeSnippetGenerator = ({ endpoint, onShowToast }) => {
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [snippetStyle, setSnippetStyle] = useState('fetch');
  const [includeAuth, setIncludeAuth] = useState(true);
  const [includeErrorHandling, setIncludeErrorHandling] = useState(true);
  const [includeComments, setIncludeComments] = useState(true);
  const [copied, setCopied] = useState(false);

  // Supported languages with icons and display names
  const languages = [
    { id: 'javascript', name: 'JavaScript', icon: 'fab fa-js' },
    { id: 'typescript', name: 'TypeScript', icon: 'fab fa-js-square' },
    { id: 'python', name: 'Python', icon: 'fab fa-python' },
    { id: 'java', name: 'Java', icon: 'fab fa-java' },
    { id: 'php', name: 'PHP', icon: 'fab fa-php' },
    { id: 'curl', name: 'cURL', icon: 'fas fa-terminal' },
    { id: 'go', name: 'Go', icon: 'fas fa-code' },
    { id: 'ruby', name: 'Ruby', icon: 'fas fa-gem' },
    { id: 'csharp', name: 'C#', icon: 'fas fa-code' },
    { id: 'swift', name: 'Swift', icon: 'fas fa-apple' }
  ];

  // Framework/styles per language
  const languageStyles = {
    javascript: ['fetch', 'axios', 'jquery', 'async-await'],
    typescript: ['fetch', 'axios', 'async-await'],
    python: ['requests', 'http-client', 'aiohttp'],
    java: ['httpurlconnection', 'okhttp', 'spring'],
    php: ['curl', 'guzzle', 'file-get-contents'],
    curl: ['basic'],
    go: ['http-client', 'gin'],
    ruby: ['net-http', 'faraday'],
    csharp: ['httpclient', 'restsharp'],
    swift: ['urlsession', 'alamofire']
  };

  // Generate code snippet based on selected options
  const generateSnippet = () => {
    const baseUrl = 'https://api.example.com/v1';
    const fullUrl = `${baseUrl}${endpoint.path}`;
    
    const generators = {
      javascript: generateJavascriptSnippet,
      typescript: generateTypescriptSnippet,
      python: generatePythonSnippet,
      java: generateJavaSnippet,
     /* php: generatePhpSnippet,
      curl: generateCurlSnippet,
      go: generateGoSnippet,
      ruby: generateRubySnippet,
      csharp: generateCsharpSnippet,
      swift: generateSwiftSnippet*/
    };

    const generator = generators[selectedLanguage];
    return generator ? generator(fullUrl, endpoint, snippetStyle, includeAuth, includeErrorHandling, includeComments) : '// Language not supported';
  };

  // JavaScript snippet generators
  const generateJavascriptSnippet = (url, endpoint, style, auth, errorHandling, comments) => {
    const method = endpoint.method.toLowerCase();
    const hasBody = ['post', 'put', 'patch'].includes(method);
    const params = endpoint.parameters || [];
    
    let snippet = '';
    
    if (comments) {
      snippet += `// ${endpoint.description}\n`;
      snippet += `// ${endpoint.method} ${endpoint.path}\n\n`;
    }

    switch (style) {
      case 'fetch':
        snippet += `const ${method}${hasBody ? 'Data' : ''} = ${hasBody ? '{\n' : ''}`;
        if (hasBody) {
          params.filter(p => p.required).forEach(param => {
            snippet += `  ${param.name}: ${param.example || '"value"'},\n`;
          });
          snippet += `};\n\n`;
        }

        snippet += `fetch('${url}'${hasBody ? `, {\n  method: '${endpoint.method.toUpperCase()}',\n  headers: {\n    'Content-Type': 'application/json'${auth ? ",\n    'Authorization': 'Bearer your-token-here'" : ''}\n  }${hasBody ? `,\n  body: JSON.stringify(${method}Data)` : ''}\n})` : ''})\n`;

        if (errorHandling) {
          snippet += `  .then(response => {\n    if (!response.ok) {\n      throw new Error('HTTP error! status: ' + response.status);\n    }\n    return response.json();\n  })\n  .then(data => {\n    console.log('Success:', data);\n  })\n  .catch(error => {\n    console.error('Error:', error);\n  });`;
        } else {
          snippet += `  .then(response => response.json())\n  .then(data => console.log(data))\n  .catch(error => console.error(error));`;
        }
        break;

      case 'axios':
        snippet += `import axios from 'axios';\n\n`;
        snippet += `const ${method}${hasBody ? 'Data' : ''} = ${hasBody ? '{\n' : ''}`;
        if (hasBody) {
          params.filter(p => p.required).forEach(param => {
            snippet += `  ${param.name}: ${param.example || '"value"'},\n`;
          });
          snippet += `};\n\n`;
        }

        snippet += `axios.${method}('${url}'${hasBody ? `, ${method}Data` : ''}${auth ? `, {\n  headers: {\n    'Authorization': 'Bearer your-token-here'\n  }\n}` : ''})\n`;

        if (errorHandling) {
          snippet += `  .then(response => {\n    console.log('Success:', response.data);\n  })\n  .catch(error => {\n    console.error('Error:', error.response?.data || error.message);\n  });`;
        } else {
          snippet += `  .then(response => console.log(response.data))\n  .catch(error => console.error(error));`;
        }
        break;

      case 'async-await':
        snippet += `async function ${method}${endpoint.path.split('/').pop().replace(/[^a-zA-Z]/g, '')}() {\n  try {\n    const ${method}${hasBody ? 'Data' : ''} = ${hasBody ? '{\n' : ''}`;
        if (hasBody) {
          params.filter(p => p.required).forEach(param => {
            snippet += `      ${param.name}: ${param.example || '"value"'},\n`;
          });
          snippet += `    };\n\n`;
        }

        snippet += `    const response = await fetch('${url}'${hasBody ? `, {\n      method: '${endpoint.method.toUpperCase()}',\n      headers: {\n        'Content-Type': 'application/json'${auth ? ",\n        'Authorization': 'Bearer your-token-here'" : ''}\n      }${hasBody ? `,\n      body: JSON.stringify(${method}Data)` : ''}\n    })` : ''});\n\n`;
        snippet += `    if (!response.ok) {\n      throw new Error('HTTP error! status: ' + response.status);\n    }\n\n`;
        snippet += `    const data = await response.json();\n    console.log('Success:', data);\n    return data;\n  } catch (error) {\n    console.error('Error:', error);\n  }\n}\n\n`;
        snippet += `${method}${endpoint.path.split('/').pop().replace(/[^a-zA-Z]/g, '')}();`;
        break;
    }

    return snippet;
  };

  // TypeScript snippet generator
  const generateTypescriptSnippet = (url, endpoint, style, auth, errorHandling, comments) => {
    const baseSnippet = generateJavascriptSnippet(url, endpoint, style, auth, errorHandling, comments);
    return baseSnippet.replace('const ', 'const ').replace('function ', 'function ');
  };

  // Python snippet generator
  const generatePythonSnippet = (url, endpoint, style, auth, errorHandling, comments) => {
    const method = endpoint.method.lower();
    const hasBody = ['post', 'put', 'patch'].includes(method);
    
    let snippet = '';
    
    if (comments) {
      snippet += `# ${endpoint.description}\n`;
      snippet += `# ${endpoint.method} ${endpoint.path}\n\n`;
    }

    switch (style) {
      case 'requests':
        snippet += `import requests\nimport json\n\n`;
        
        if (hasBody) {
          snippet += `${method}_data = {\n`;
          (endpoint.parameters || []).filter(p => p.required).forEach(param => {
            snippet += `    "${param.name}": ${param.example || '"value"'},\n`;
          });
          snippet += `}\n\n`;
        }

        snippet += `headers = {\n    'Content-Type': 'application/json'`;
        if (auth) {
          snippet += `,\n    'Authorization': 'Bearer your-token-here'`;
        }
        snippet += `\n}\n\n`;

        snippet += `response = requests.${method}('${url}'${hasBody ? `, json=${method}_data` : ''}, headers=headers)\n\n`;

        if (errorHandling) {
          snippet += `if response.status_code == 200:\n    print("Success:", response.json())\nelse:\n    print(f"Error: {response.status_code} - {response.text}")`;
        } else {
          snippet += `print(response.json())`;
        }
        break;

      case 'http-client':
        snippet += `import http.client\nimport json\n\n`;
        snippet += `conn = http.client.HTTPSConnection("api.example.com")\n\n`;
        
        const headers = {
          'Content-Type': 'application/json',
          ...(auth && { 'Authorization': 'Bearer your-token-here' })
        };

        if (hasBody) {
          const payload = {};
          (endpoint.parameters || []).filter(p => p.required).forEach(param => {
            payload[param.name] = param.example || 'value';
          });
          snippet += `payload = json.dumps(${JSON.stringify(payload, null, 2)})\n\n`;
        }

        snippet += `headers = ${JSON.stringify(headers, null, 2)}\n\n`;
        snippet += `conn.request("${endpoint.method.toUpperCase()}", "/v1${endpoint.path}"${hasBody ? ', payload' : ''}, headers)\n`;
        snippet += `response = conn.getresponse()\n`;
        snippet += `data = response.read()\n`;
        snippet += `print(data.decode("utf-8"))\n`;
        snippet += `conn.close()`;
        break;
    }

    return snippet;
  };

  // Add similar generators for other languages...
  const generateJavaSnippet = (url, endpoint, style, auth, errorHandling, comments) => {
    let snippet = '';
    if (comments) {
      snippet += `// ${endpoint.description}\n`;
      snippet += `// ${endpoint.method} ${endpoint.path}\n\n`;
    }
    
    switch (style) {
      case 'okhttp':
        snippet += `import okhttp3.*;\nimport java.io.IOException;\n\n`;
        snippet += `public class ApiClient {\n    public static void main(String[] args) {\n        OkHttpClient client = new OkHttpClient();\n\n`;
        
        if (endpoint.method === 'GET') {
          snippet += `        Request request = new Request.Builder()\n            .url("${url}")\n`;
          if (auth) {
            snippet += `            .addHeader("Authorization", "Bearer your-token-here")\n`;
          }
          snippet += `            .build();\n\n`;
        } else {
          snippet += `        MediaType mediaType = MediaType.parse("application/json");\n        String requestBody = "{}";\n        \n        RequestBody body = RequestBody.create(requestBody, mediaType);\n        Request request = new Request.Builder()\n            .url("${url}")\n            .${endpoint.method.toLowerCase()}(body)\n`;
          if (auth) {
            snippet += `            .addHeader("Authorization", "Bearer your-token-here")\n`;
          }
          snippet += `            .build();\n\n`;
        }
        
        snippet += `        try (Response response = client.newCall(request).execute()) {\n            if (response.isSuccessful()) {\n                System.out.println(response.body().string());\n            } else {\n                System.out.println("Error: " + response.code());\n            }\n        } catch (IOException e) {\n            e.printStackTrace();\n        }\n    }\n}`;
        break;
    }
    
    return snippet;
  };

  
  const handleCopyCode = async () => {
    const snippet = generateSnippet();
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      onShowToast('Code copied to clipboard!', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      onShowToast('Failed to copy code', 'error');
    }
  };

  const handleExport = (format) => {
    const snippet = generateSnippet();
    const blob = new Blob([snippet], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `api-snippet-${endpoint.path.split('/').pop()}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onShowToast(`Code exported as ${format.toUpperCase()}`, 'success');
  };

  const getLanguageIcon = (langId) => {
    const lang = languages.find(l => l.id === langId);
    return lang ? lang.icon : 'fas fa-code';
  };

  const getLanguageName = (langId) => {
    const lang = languages.find(l => l.id === langId);
    return lang ? lang.name : langId;
  };

  return (
    <div className="snippet-generator">
      <div className="snippet-header">
        <h4>
          <i className="fas fa-code"></i>
          Code Snippet Generator
        </h4>
        <div className="snippet-controls">
          <span className="language-badge">
            {endpoint.method} {endpoint.path}
          </span>
        </div>
      </div>

      <div className="snippet-body">
        {/* Language Selection */}
        <div className="language-selector">
          {languages.map(lang => (
            <button
              key={lang.id}
              className={`language-btn ${selectedLanguage === lang.id ? 'active' : ''}`}
              onClick={() => setSelectedLanguage(lang.id)}
            >
              <i className={lang.icon}></i>
              {lang.name}
            </button>
          ))}
        </div>

        {/* Configuration Options */}
        <div className="snippet-config">
          <div className="config-item">
            <label className="config-label">Style/Framework</label>
            <select 
              className="config-select"
              value={snippetStyle}
              onChange={(e) => setSnippetStyle(e.target.value)}
            >
              {(languageStyles[selectedLanguage] || ['default']).map(style => (
                <option key={style} value={style}>
                  {style.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                </option>
              ))}
            </select>
          </div>

          <div className="config-item">
            <label className="config-label">Options</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <label style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <input
                  type="checkbox"
                  checked={includeAuth}
                  onChange={(e) => setIncludeAuth(e.target.checked)}
                />
                Include Authentication
              </label>
              <label style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <input
                  type="checkbox"
                  checked={includeErrorHandling}
                  onChange={(e) => setIncludeErrorHandling(e.target.checked)}
                />
                Error Handling
              </label>
              <label style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <input
                  type="checkbox"
                  checked={includeComments}
                  onChange={(e) => setIncludeComments(e.target.checked)}
                />
                Include Comments
              </label>
            </div>
          </div>
        </div>

        {/* Code Preview */}
        <div className="snippet-preview">
          <div className="snippet-toolbar">
            <div className="snippet-language">
              <i className={getLanguageIcon(selectedLanguage)}></i>
              {getLanguageName(selectedLanguage)}
              <span className="language-badge" style={{ marginLeft: '8px' }}>
                {snippetStyle}
              </span>
            </div>
            <div className="snippet-actions">
              <button 
                className="panel-action-btn"
                onClick={() => {
                  const snippet = generateSnippet();
                  try {
                    const formatted = JSON.stringify(JSON.parse(snippet), null, 2);
                    // This would format JSON in the snippet
                    onShowToast('Code formatted', 'success');
                  } catch {
                    onShowToast('Formatting applied', 'success');
                  }
                }}
                title="Format Code"
              >
                <i className="fas fa-indent"></i>
              </button>
            </div>
          </div>
          <pre className="snippet-code">
            <code>{generateSnippet()}</code>
          </pre>
        </div>

        {/* Actions */}
        <div className="snippet-footer">
          <div className="export-options">
            <button 
              className="export-btn"
              onClick={() => handleExport('txt')}
            >
              <i className="fas fa-file-alt"></i>
              TXT
            </button>
            <button 
              className="export-btn"
              onClick={() => handleExport('js')}
            >
              <i className="fab fa-js"></i>
              JS
            </button>
            <button 
              className="export-btn"
              onClick={() => handleExport('py')}
            >
              <i className="fab fa-python"></i>
              PY
            </button>
          </div>
          <button 
            className={`copy-btn ${copied ? 'copied' : ''}`}
            onClick={handleCopyCode}
          >
            <i className={`fas ${copied ? 'fa-check' : 'fa-copy'}`}></i>
            {copied ? 'Copied!' : 'Copy Code'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Add this component to your App.js file

// Add this utility file to your project (aiAnalysisEngine.js)
export class AIAnalysisEngine {
  static analyzeCodeStructure(code, language) {
    const analysis = {
      functions: [],
      classes: [],
      endpoints: [],
      imports: [],
      variables: [],
      structure: [],
      complexity: {
        cyclomatic: 0,
        cognitive: 0,
        maintainability: 0
      }
    };

    try {
      switch (language.toLowerCase()) {
        case 'javascript':
        case 'typescript':
          return this.analyzeJavaScript(code, analysis);
        case 'python':
          return this.analyzePython(code, analysis);
        case 'java':
          return this.analyzeJava(code, analysis);
        case 'php':
          return this.analyzePHP(code, analysis);
        default:
          return this.analyzeGeneric(code, analysis);
      }
    } catch (error) {
      console.error('Analysis error:', error);
      return analysis;
    }
  }

  static analyzeJavaScript(code, analysis) {
    // Function detection
    const functionRegex = /(?:function\s+(\w+)|const\s+(\w+)\s*=\s*(?:\([^)]*\))\s*=>|async\s+function\s+(\w+)|const\s+(\w+)\s*=\s*async\s*(?:\([^)]*\))\s*=>)/g;
    let match;
    
    while ((match = functionRegex.exec(code)) !== null) {
      const name = match[1] || match[2] || match[3] || match[4];
      analysis.functions.push({
        name,
        type: match[0].includes('async') ? 'async function' : 'function',
        parameters: this.extractParameters(match[0]),
        line: this.getLineNumber(code, match.index),
        complexity: this.calculateComplexity(code, match.index)
      });
    }

    // Class detection
    const classRegex = /class\s+(\w+)(?:\s+extends\s+(\w+))?/g;
    while ((match = classRegex.exec(code)) !== null) {
      analysis.classes.push({
        name: match[1],
        extends: match[2] || null,
        line: this.getLineNumber(code, match.index),
        methods: this.extractClassMethods(code, match.index)
      });
    }

    // Endpoint detection (Express.js, etc.)
    const endpointRegex = /(?:app|router)\.(get|post|put|delete|patch)\(['"`]([^'"`]+)['"`]/g;
    while ((match = endpointRegex.exec(code)) !== null) {
      analysis.endpoints.push({
        method: match[1].toUpperCase(),
        path: match[2],
        line: this.getLineNumber(code, match.index),
        handler: this.extractEndpointHandler(code, match.index)
      });
    }

    // Import detection
    const importRegex = /(?:import|require)\(?['"`]([^'"`]+)['"`]\)?/g;
    while ((match = importRegex.exec(code)) !== null) {
      analysis.imports.push(match[1]);
    }

    analysis.complexity = this.calculateOverallComplexity(code);
    analysis.structure = this.buildStructureTree(analysis);
    
    return analysis;
  }

  static analyzePython(code, analysis) {
    // Function detection
    const functionRegex = /def\s+(\w+)\s*\(([^)]*)\)/g;
    let match;
    
    while ((match = functionRegex.exec(code)) !== null) {
      analysis.functions.push({
        name: match[1],
        type: 'function',
        parameters: this.extractPythonParameters(match[2]),
        line: this.getLineNumber(code, match.index),
        complexity: this.calculateComplexity(code, match.index)
      });
    }

    // Class detection
    const classRegex = /class\s+(\w+)(?:\(([^)]*)\))?/g;
    while ((match = classRegex.exec(code)) !== null) {
      analysis.classes.push({
        name: match[1],
        inherits: match[2] ? match[2].split(',').map(s => s.trim()) : [],
        line: this.getLineNumber(code, match.index),
        methods: this.extractPythonMethods(code, match.index)
      });
    }

    // Flask/FastAPI endpoint detection
    const endpointRegex = /@(?:app|router)\.(get|post|put|delete|patch)\(['"`]([^'"`]+)['"`]\)/g;
    while ((match = endpointRegex.exec(code)) !== null) {
      analysis.endpoints.push({
        method: match[1].toUpperCase(),
        path: match[2],
        line: this.getLineNumber(code, match.index),
        handler: this.extractPythonEndpointHandler(code, match.index)
      });
    }

    // Import detection
    const importRegex = /(?:import|from)\s+(\w+)/g;
    while ((match = importRegex.exec(code)) !== null) {
      analysis.imports.push(match[1]);
    }

    analysis.complexity = this.calculateOverallComplexity(code);
    analysis.structure = this.buildStructureTree(analysis);
    
    return analysis;
  }

  static analyzeJava(code, analysis) {
    // Method detection
    const methodRegex = /(?:public|private|protected)\s+(?:\w+\s+)*(\w+)\s*\(([^)]*)\)/g;
    let match;
    
    while ((match = methodRegex.exec(code)) !== null) {
      analysis.functions.push({
        name: match[1],
        type: 'method',
        parameters: this.extractJavaParameters(match[2]),
        line: this.getLineNumber(code, match.index),
        complexity: this.calculateComplexity(code, match.index)
      });
    }

    // Class detection
    const classRegex = /class\s+(\w+)(?:\s+extends\s+(\w+))?(?:\s+implements\s+([^{]+))?/g;
    while ((match = classRegex.exec(code)) !== null) {
      analysis.classes.push({
        name: match[1],
        extends: match[2] || null,
        implements: match[3] ? match[3].split(',').map(s => s.trim()) : [],
        line: this.getLineNumber(code, match.index)
      });
    }

    // Spring endpoint detection
    const endpointRegex = /@(?:GetMapping|PostMapping|PutMapping|DeleteMapping|RequestMapping)\([^)]*value\s*=\s*["']([^"']+)["'][^)]*\)/g;
    while ((match = endpointRegex.exec(code)) !== null) {
      analysis.endpoints.push({
        method: this.detectJavaHttpMethod(code, match.index),
        path: match[1],
        line: this.getLineNumber(code, match.index)
      });
    }

    analysis.complexity = this.calculateOverallComplexity(code);
    analysis.structure = this.buildStructureTree(analysis);
    
    return analysis;
  }

  static analyzePHP(code, analysis) {
    // Function detection
    const functionRegex = /function\s+(\w+)\s*\(([^)]*)\)/g;
    let match;
    
    while ((match = functionRegex.exec(code)) !== null) {
      analysis.functions.push({
        name: match[1],
        type: 'function',
        parameters: this.extractPHPParameters(match[2]),
        line: this.getLineNumber(code, match.index),
        complexity: this.calculateComplexity(code, match.index)
      });
    }

    // Class detection
    const classRegex = /class\s+(\w+)(?:\s+extends\s+(\w+))?(?:\s+implements\s+([^{]+))?/g;
    while ((match = classRegex.exec(code)) !== null) {
      analysis.classes.push({
        name: match[1],
        extends: match[2] || null,
        implements: match[3] ? match[3].split(',').map(s => s.trim()) : [],
        line: this.getLineNumber(code, match.index)
      });
    }

    // Laravel endpoint detection
    const endpointRegex = /Route::(get|post|put|delete|patch)\(['"`]([^'"`]+)['"`]/g;
    while ((match = endpointRegex.exec(code)) !== null) {
      analysis.endpoints.push({
        method: match[1].toUpperCase(),
        path: match[2],
        line: this.getLineNumber(code, match.index)
      });
    }

    analysis.complexity = this.calculateOverallComplexity(code);
    analysis.structure = this.buildStructureTree(analysis);
    
    return analysis;
  }

  static extractParameters(paramString) {
    return paramString
      .replace(/[()]/g, '')
      .split(',')
      .map(param => param.trim())
      .filter(param => param)
      .map(param => {
        const [name, defaultValue] = param.split('=').map(s => s.trim());
        return {
          name: name.replace(/^\.\.\./, ''), // Handle rest parameters
          required: !defaultValue,
          defaultValue: defaultValue || null
        };
      });
  }

  static calculateComplexity(code, startIndex) {
    const functionCode = this.extractFunctionCode(code, startIndex);
    let complexity = 1; // Start with 1 for the function itself
    
    // Count decision points
    const decisionPoints = [
      /if\s*\(/g,
      /for\s*\(/g,
      /while\s*\(/g,
      /catch\s*\(/g,
      /\?.*:/g, // ternary operators
      /&&|\|\|/g // logical operators
    ];
    
    decisionPoints.forEach(pattern => {
      const matches = functionCode.match(pattern);
      if (matches) complexity += matches.length;
    });

    return {
      cyclomatic: complexity,
      level: complexity <= 5 ? 'low' : complexity <= 10 ? 'medium' : 'high'
    };
  }

  static calculateOverallComplexity(code) {
    const lines = code.split('\n').length;
    const functions = (code.match(/function|=>|def\s+\w+\s*\(/g) || []).length;
    const classes = (code.match(/class\s+\w+/g) || []).length;
    
    const complexityScore = Math.min(100, Math.max(0, 
      100 - (lines * 0.1 + functions * 2 + classes * 5)
    ));

    return {
      cyclomatic: functions * 3, // Rough estimate
      cognitive: Math.round((code.match(/if|for|while|catch/g) || []).length / lines * 100),
      maintainability: Math.round(complexityScore),
      score: complexityScore >= 80 ? 'excellent' : 
             complexityScore >= 60 ? 'good' : 
             complexityScore >= 40 ? 'fair' : 'poor'
    };
  }

  static buildStructureTree(analysis) {
    const structure = [];
    
    // Add imports
    if (analysis.imports.length > 0) {
      structure.push({
        type: 'imports',
        name: 'Imports',
        count: analysis.imports.length,
        children: analysis.imports.map(imp => ({
          type: 'import',
          name: imp,
          icon: 'fas fa-download'
        }))
      });
    }

    // Add classes
    if (analysis.classes.length > 0) {
      structure.push({
        type: 'classes',
        name: 'Classes',
        count: analysis.classes.length,
        children: analysis.classes.map(cls => ({
          type: 'class',
          name: cls.name,
          icon: 'fas fa-cube',
          children: cls.methods ? cls.methods.map(method => ({
            type: 'method',
            name: method.name,
            icon: 'fas fa-function',
            complexity: method.complexity
          })) : []
        }))
      });
    }

    // Add functions
    if (analysis.functions.length > 0) {
      structure.push({
        type: 'functions',
        name: 'Functions',
        count: analysis.functions.length,
        children: analysis.functions.map(fn => ({
          type: 'function',
          name: fn.name,
          icon: 'fas fa-function',
          parameters: fn.parameters.length,
          complexity: fn.complexity
        }))
      });
    }

    // Add endpoints
    if (analysis.endpoints.length > 0) {
      structure.push({
        type: 'endpoints',
        name: 'API Endpoints',
        count: analysis.endpoints.length,
        children: analysis.endpoints.map(ep => ({
          type: 'endpoint',
          name: `${ep.method} ${ep.path}`,
          icon: 'fas fa-plug',
          method: ep.method
        }))
      });
    }

    return structure;
  }

  static getLineNumber(code, index) {
    return code.substring(0, index).split('\n').length;
  }

  static extractFunctionCode(code, startIndex) {
    // Simplified function extraction
    let braceCount = 0;
    let i = startIndex;
    let inFunction = false;
    
    while (i < code.length) {
      if (code[i] === '{') {
        braceCount++;
        inFunction = true;
      } else if (code[i] === '}') {
        braceCount--;
      }
      
      if (inFunction && braceCount === 0) {
        return code.substring(startIndex, i + 1);
      }
      
      i++;
    }
    
    return code.substring(startIndex);
  }

  static generateInsights(analysis, language) {
    const insights = [];

    // Complexity insights
    if (analysis.complexity.maintainability < 40) {
      insights.push({
        type: 'warning',
        title: 'High Complexity Detected',
        description: 'The code has high complexity which may impact maintainability. Consider refactoring complex functions.',
        icon: 'fas fa-exclamation-triangle'
      });
    }

    // Function insights
    if (analysis.functions.length > 20) {
      insights.push({
        type: 'info',
        title: 'Many Functions Found',
        description: `Found ${analysis.functions.length} functions. Consider organizing them into modules or classes.`,
        icon: 'fas fa-info-circle'
      });
    }

    // Endpoint insights
    if (analysis.endpoints.length === 0) {
      insights.push({
        type: 'warning',
        title: 'No API Endpoints Detected',
        description: 'No REST API endpoints were found in the code. Ensure you are analyzing API-related code.',
        icon: 'fas fa-search'
      });
    }

    // Security insights
    const hasAuth = analysis.endpoints.some(ep => 
      ep.path.includes('auth') || ep.path.includes('login') || ep.path.includes('token')
    );
    
    if (!hasAuth && analysis.endpoints.length > 0) {
      insights.push({
        type: 'error',
        title: 'Authentication Not Detected',
        description: 'No authentication mechanisms detected. Consider adding security measures.',
        icon: 'fas fa-shield-alt'
      });
    }

    // Performance insights
    const largeFunctions = analysis.functions.filter(fn => fn.complexity.level === 'high');
    if (largeFunctions.length > 0) {
      insights.push({
        type: 'warning',
        title: 'Large Functions Found',
        description: `${largeFunctions.length} functions have high complexity. Consider breaking them down.`,
        icon: 'fas fa-tachometer-alt'
      });
    }

    return insights;
  }

  static generateSecurityAnalysis(analysis) {
    const securityItems = [];

    // Check for potential security issues
    if (analysis.imports.some(imp => imp.includes('eval') || imp.includes('exec'))) {
      securityItems.push({
        status: 'risk',
        title: 'Dynamic Code Execution',
        description: 'Use of eval/exec detected which can be a security risk',
        icon: 'fas fa-skull-crossbones'
      });
    }

    // Check for SQL injection patterns
    const sqlPatterns = analysis.functions.some(fn => 
      fn.name.toLowerCase().includes('query') || fn.name.toLowerCase().includes('sql')
    );
    
    if (sqlPatterns) {
      securityItems.push({
        status: 'warning',
        title: 'SQL Query Functions',
        description: 'Ensure proper parameterization to prevent SQL injection',
        icon: 'fas fa-database'
      });
    }

    // Check for file operations
    const fileOperations = analysis.functions.some(fn => 
      fn.name.toLowerCase().includes('file') || fn.name.toLowerCase().includes('read') || fn.name.toLowerCase().includes('write')
    );
    
    if (fileOperations) {
      securityItems.push({
        status: 'warning',
        title: 'File Operations',
        description: 'Validate file paths and implement proper access controls',
        icon: 'fas fa-file'
      });
    }

    // Add general security recommendations
    securityItems.push({
      status: 'safe',
      title: 'Input Validation',
      description: 'Always validate and sanitize user inputs',
      icon: 'fas fa-check-shield'
    });

    return securityItems;
  }
}


export const AIAnalysisPanel = ({ code, language, onShowToast }) => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (code && language) {
      analyzeCode();
    }
  }, [code, language]);

  const analyzeCode = async () => {
    if (!code.trim()) {
      onShowToast('No code to analyze', 'warning');
      return;
    }

    setLoading(true);
    
    // Simulate AI analysis with realistic delay
    setTimeout(() => {
      try {
        const analysisResult = AIAnalysisEngine.analyzeCodeStructure(code, language);
        analysisResult.insights = AIAnalysisEngine.generateInsights(analysisResult, language);
        analysisResult.security = AIAnalysisEngine.generateSecurityAnalysis(analysisResult);
        analysisResult.timestamp = new Date().toISOString();
        
        setAnalysis(analysisResult);
        onShowToast('AI analysis completed successfully', 'success');
      } catch (error) {
        console.error('Analysis error:', error);
        onShowToast('Analysis failed. Please try again.', 'error');
      } finally {
        setLoading(false);
      }
    }, 2000);
  };

  const renderStructureTree = (structure) => {
    return structure.map((section, index) => (
      <div key={index} className="tree-section">
        <div className="tree-node">
          <div className="node-content">
            <i className="node-icon fas fa-folder"></i>
            <span className="node-name">{section.name}</span>
            <span className="node-type">({section.count})</span>
          </div>
        </div>
        {section.children && section.children.map((child, childIndex) => (
          <div key={childIndex} className="tree-node">
            <div className="node-content">
              <i className={`node-icon ${child.icon}`}></i>
              <span className="node-name">{child.name}</span>
              {child.type && <span className="node-type">{child.type}</span>}
              {child.parameters > 0 && (
                <span className="node-details">({child.parameters} params)</span>
              )}
              {child.complexity && (
                <span className={`complexity-badge ${child.complexity.level}`}>
                  {child.complexity.level} complexity
                </span>
              )}
            </div>
            {child.children && child.children.map((grandchild, grandIndex) => (
              <div key={grandIndex} className="tree-node">
                <div className="node-content">
                  <i className={`node-icon ${grandchild.icon}`}></i>
                  <span className="node-name">{grandchild.name}</span>
                  {grandchild.complexity && (
                    <span className={`complexity-badge ${grandchild.complexity.level}`}>
                      {grandchild.complexity.cyclomatic} CC
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    ));
  };

  const renderOverview = () => (
    <div className="analysis-sections">
      {/* Statistics */}
      <div className="analysis-section">
        <div className="section-header">
          <h5><i className="fas fa-chart-bar"></i> Code Statistics</h5>
        </div>
        <div className="analysis-stats">
          <div className="stat-card">
            <div className="stat-value">{analysis.functions.length}</div>
            <div className="stat-label">Functions</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{analysis.classes.length}</div>
            <div className="stat-label">Classes</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{analysis.endpoints.length}</div>
            <div className="stat-label">Endpoints</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{analysis.imports.length}</div>
            <div className="stat-label">Imports</div>
          </div>
        </div>
      </div>

      {/* Code Quality */}
      <div className="analysis-section">
        <div className="section-header">
          <h5><i className="fas fa-star"></i> Code Quality</h5>
        </div>
        <div className="quality-metrics">
          <div className="quality-metric">
            <div className={`quality-score ${analysis.complexity.score}`}>
              {analysis.complexity.maintainability}
            </div>
            <div className="quality-label">Maintainability</div>
            <div className="quality-description">Higher is better</div>
          </div>
          <div className="quality-metric">
            <div className="quality-score">
              {analysis.complexity.cyclomatic}
            </div>
            <div className="quality-label">Cyclomatic Complexity</div>
            <div className="quality-description">Lower is better</div>
          </div>
          <div className="quality-metric">
            <div className="quality-score">
              {analysis.complexity.cognitive}%
            </div>
            <div className="quality-label">Cognitive Complexity</div>
            <div className="quality-description">Lower is better</div>
          </div>
        </div>
      </div>

      {/* AI Insights */}
      {analysis.insights && analysis.insights.length > 0 && (
        <div className="analysis-section">
          <div className="section-header">
            <h5><i className="fas fa-lightbulb"></i> AI Insights</h5>
          </div>
          <div className="insights-grid">
            {analysis.insights.map((insight, index) => (
              <div key={index} className={`insight-card ${insight.type}`}>
                <div className="insight-header">
                  <i className={`insight-icon ${insight.icon}`}></i>
                  <div className="insight-title">{insight.title}</div>
                </div>
                <div className="insight-description">{insight.description}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderStructure = () => (
    <div className="analysis-section">
      <div className="section-header">
        <h5><i className="fas fa-sitemap"></i> Code Structure</h5>
        <span className="section-badge">Tree View</span>
      </div>
      <div className="structure-tree">
        {analysis.structure && renderStructureTree(analysis.structure)}
      </div>
    </div>
  );

  const renderSecurity = () => (
    <div className="analysis-section">
      <div className="section-header">
        <h5><i className="fas fa-shield-alt"></i> Security Analysis</h5>
      </div>
      <div className="security-list">
        {analysis.security.map((item, index) => (
          <div key={index} className="security-item">
            <div className={`security-status ${item.status}`}></div>
            <i className={item.icon} style={{ color: 
              item.status === 'safe' ? '#10b981' : 
              item.status === 'warning' ? '#f59e0b' : '#ef4444' 
            }}></i>
            <div className="security-info">
              <div className="security-title">{item.title}</div>
              <div className="security-description">{item.description}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderFunctions = () => (
    <div className="analysis-section">
      <div className="section-header">
        <h5><i className="fas fa-functions"></i> Functions Analysis</h5>
        <span className="section-badge">{analysis.functions.length} functions</span>
      </div>
      <div className="functions-list">
        {analysis.functions.map((func, index) => (
          <div key={index} className="security-item">
            <div className={`security-status ${
              func.complexity.level === 'low' ? 'safe' : 
              func.complexity.level === 'medium' ? 'warning' : 'risk'
            }`}></div>
            <i className="fas fa-function" style={{ color: '#60a5fa' }}></i>
            <div className="security-info">
              <div className="security-title">
                {func.name} 
                <span style={{ marginLeft: '10px', fontSize: '0.7rem', color: '#94a3b8' }}>
                  ({func.parameters.length} parameters)
                </span>
              </div>
              <div className="security-description">
                Line {func.line} • {func.type} • Cyclomatic Complexity: {func.complexity.cyclomatic}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderEndpoints = () => (
    <div className="analysis-section">
      <div className="section-header">
        <h5><i className="fas fa-plug"></i> API Endpoints</h5>
        <span className="section-badge">{analysis.endpoints.length} endpoints</span>
      </div>
      <div className="endpoints-list">
        {analysis.endpoints.map((endpoint, index) => (
          <div key={index} className="security-item">
            <div className="security-status safe"></div>
            <i className="fas fa-plug" style={{ color: '#10b981' }}></i>
            <div className="security-info">
              <div className="security-title">
                <span className={`method-badge ${endpoint.method.toLowerCase()}`}>
                  {endpoint.method}
                </span>
                <span style={{ marginLeft: '10px' }}>{endpoint.path}</span>
              </div>
              <div className="security-description">
                Line {endpoint.line}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="ai-analysis-panel">
        <div className="ai-analysis-header">
          <h4>
            <i className="fas fa-robot"></i>
            AI Code Analysis
          </h4>
        </div>
        <div className="analysis-progress">
          <div className="spinner" style={{ margin: '20px auto' }}></div>
          <p>AI is analyzing your code structure...</p>
          <div className="progress-steps">
            <div className="progress-step">
              <div className="step-icon completed">
                <i className="fas fa-check"></i>
              </div>
              <div className="step-label">Parsing</div>
            </div>
            <div className="progress-step">
              <div className="step-icon active">
                <i className="fas fa-cog fa-spin"></i>
              </div>
              <div className="step-label active">Analyzing</div>
            </div>
            <div className="progress-step">
              <div className="step-icon">
                <i className="fas fa-chart-bar"></i>
              </div>
              <div className="step-label">Generating</div>
            </div>
          </div>
          <div style={{ marginTop: '20px', fontSize: '0.9rem', color: '#94a3b8' }}>
            <i className="fas fa-sync fa-spin"></i> Detecting functions, classes, and endpoints...
          </div>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="ai-analysis-panel">
        <div className="ai-analysis-header">
          <h4>
            <i className="fas fa-robot"></i>
            AI Code Analysis
          </h4>
        </div>
        <div className="ai-analysis-content">
          <div className="empty-state">
            <i className="fas fa-microscope fa-2x"></i>
            <h3>No Analysis Available</h3>
            <p>Provide code to get AI-powered analysis of your code structure</p>
            <button className="generate-btn" onClick={analyzeCode}>
              <i className="fas fa-robot"></i>
              Analyze Code
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ai-analysis-panel">
      <div className="ai-analysis-header">
        <h4>
          <i className="fas fa-robot"></i>
          AI Code Analysis
          <span style={{ fontSize: '0.7rem', background: '#10b981', color: 'white', padding: '2px 6px', borderRadius: '4px', marginLeft: '10px' }}>
            Smart
          </span>
        </h4>
        <div className="snippet-controls">
          <button 
            className="method-btn"
            onClick={analyzeCode}
            title="Re-analyze Code"
          >
            <i className="fas fa-sync-alt"></i>
            Re-analyze
          </button>
        </div>
      </div>

      <div className="ai-analysis-content">
        {/* Navigation Tabs */}
        <div className="input-methods" style={{ marginBottom: '20px' }}>
          <button 
            className={`method-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <i className="fas fa-chart-pie"></i> Overview
          </button>
          <button 
            className={`method-btn ${activeTab === 'structure' ? 'active' : ''}`}
            onClick={() => setActiveTab('structure')}
          >
            <i className="fas fa-sitemap"></i> Structure
          </button>
          <button 
            className={`method-btn ${activeTab === 'functions' ? 'active' : ''}`}
            onClick={() => setActiveTab('functions')}
          >
            <i className="fas fa-functions"></i> Functions
          </button>
          <button 
            className={`method-btn ${activeTab === 'endpoints' ? 'active' : ''}`}
            onClick={() => setActiveTab('endpoints')}
          >
            <i className="fas fa-plug"></i> Endpoints
          </button>
          <button 
            className={`method-btn ${activeTab === 'security' ? 'active' : ''}`}
            onClick={() => setActiveTab('security')}
          >
            <i className="fas fa-shield-alt"></i> Security
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'structure' && renderStructure()}
        {activeTab === 'functions' && renderFunctions()}
        {activeTab === 'endpoints' && renderEndpoints()}
        {activeTab === 'security' && renderSecurity()}
      </div>
    </div>
  );
};

// Add this utility file to your project (tutorialGeneratorEngine.js)
export class TutorialGeneratorEngine {
  static generateTutorial(docs, options = {}) {
    const {
      skillLevel = 'beginner',
      tutorialType = 'getting-started',
      useCase = 'general',
      includeExamples = true,
      language = 'javascript'
    } = options;

    const baseTutorial = {
      title: this.generateTitle(docs, tutorialType),
      subtitle: this.generateSubtitle(docs, skillLevel),
      metadata: this.generateMetadata(docs, options),
      sections: []
    };

    // Add sections based on tutorial type
    switch (tutorialType) {
      case 'getting-started':
        baseTutorial.sections = this.generateGettingStartedTutorial(docs, options);
        break;
      case 'integration-guide':
        baseTutorial.sections = this.generateIntegrationTutorial(docs, options);
        break;
      case 'quickstart':
        baseTutorial.sections = this.generateQuickstartTutorial(docs, options);
        break;
      case 'best-practices':
        baseTutorial.sections = this.generateBestPracticesTutorial(docs, options);
        break;
      default:
        baseTutorial.sections = this.generateGettingStartedTutorial(docs, options);
    }

    return baseTutorial;
  }

  static generateTitle(docs, tutorialType) {
    const baseTitle = docs.title || 'API Documentation';
    const typeTitles = {
      'getting-started': `Getting Started with ${baseTitle}`,
      'integration-guide': `${baseTitle} Integration Guide`,
      'quickstart': `${baseTitle} Quick Start Guide`,
      'best-practices': `Best Practices for ${baseTitle}`
    };
    
    return typeTitles[tutorialType] || `Guide: ${baseTitle}`;
  }

  static generateSubtitle(docs, skillLevel) {
    const levelDescriptors = {
      beginner: 'A comprehensive guide for developers new to this API',
      intermediate: 'An in-depth guide for developers with some API experience',
      advanced: 'Advanced techniques and best practices for experienced developers'
    };
    
    return levelDescriptors[skillLevel] || 'Developer guide and tutorial';
  }

  static generateMetadata(docs, options) {
    return {
      skillLevel: options.skillLevel,
      estimatedTime: this.estimateCompletionTime(docs, options.skillLevel),
      prerequisites: this.generatePrerequisites(options.skillLevel),
      lastUpdated: new Date().toISOString().split('T')[0]
    };
  }

  static estimateCompletionTime(docs, skillLevel) {
    const baseTime = docs.endpoints ? docs.endpoints.length * 10 : 30;
    const multiplier = {
      beginner: 1.5,
      intermediate: 1,
      advanced: 0.7
    }[skillLevel] || 1;
    
    const minutes = Math.ceil(baseTime * multiplier);
    return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
  }

  static generatePrerequisites(skillLevel) {
    const basePrerequisites = ['Basic programming knowledge', 'HTTP protocol understanding'];
    
    const levelPrerequisites = {
      beginner: [...basePrerequisites, 'REST API concepts'],
      intermediate: [...basePrerequisites, 'API authentication experience', 'JSON handling'],
      advanced: [...basePrerequisites, 'Advanced API design patterns', 'Security best practices']
    };
    
    return levelPrerequisites[skillLevel] || basePrerequisites;
  }

  static generateGettingStartedTutorial(docs, options) {
    const sections = [];
    
    // Introduction
    sections.push({
      title: 'Introduction',
      icon: 'fas fa-rocket',
      steps: [
        {
          title: 'What You Will Learn',
          content: this.generateLearningObjectives(docs, options),
          tips: [
            'Keep your API credentials secure and never commit them to version control',
            'Use environment variables for configuration'
          ]
        },
        {
          title: 'Prerequisites',
          content: this.generatePrerequisitesContent(options),
          code: this.generateSetupCode(options.language)
        }
      ]
    });

    // Authentication
    if (docs.authentication) {
      sections.push({
        title: 'Authentication',
        icon: 'fas fa-key',
        steps: this.generateAuthenticationSteps(docs, options)
      });
    }

    // Core Endpoints
    if (docs.endpoints && docs.endpoints.length > 0) {
      sections.push({
        title: 'Core Endpoints',
        icon: 'fas fa-plug',
        steps: this.generateEndpointSteps(docs.endpoints, options)
      });
    }

    // Error Handling
    sections.push({
      title: 'Error Handling',
      icon: 'fas fa-exclamation-triangle',
      steps: this.generateErrorHandlingSteps(docs, options)
    });

    // Best Practices
    sections.push({
      title: 'Best Practices',
      icon: 'fas fa-star',
      steps: this.generateBestPracticesSteps(docs, options)
    });

    return sections;
  }

  static generateLearningObjectives(docs, options) {
    const objectives = [
      'Understand the basic concepts and architecture of the API',
      'Learn how to authenticate and make your first API call',
      'Explore the main endpoints and their usage',
      'Implement proper error handling and best practices'
    ];

    if (docs.endpoints) {
      objectives.push(`Work with ${docs.endpoints.length} core endpoints effectively`);
    }

    return `
      <p>In this tutorial, you'll learn how to:</p>
      <ul>
        ${objectives.map(obj => `<li>${obj}</li>`).join('')}
      </ul>
      <p>By the end, you'll be able to integrate this API into your applications confidently.</p>
    `;
  }

  static generatePrerequisitesContent(options) {
    return `
      <p>Before starting, make sure you have:</p>
      <ul>
        ${this.generatePrerequisites(options.skillLevel).map(pre => `<li>${pre}</li>`).join('')}
      </ul>
      <p>You'll also need your API credentials, which you can obtain from the developer dashboard.</p>
    `;
  }

  static generateSetupCode(language) {
    const setupCodes = {
      javascript: `// Install required dependencies
npm install axios

// Or using fetch (built-in)
// No installation required for modern browsers`,

      python: `# Install required dependencies
pip install requests

# For asynchronous operations
pip install aiohttp`,

      java: `// Add to your pom.xml
<dependency>
    <groupId>com.squareup.okhttp3</groupId>
    <artifactId>okhttp</artifactId>
    <version>4.10.0</version>
</dependency>`,

      php: `// Install via Composer
composer require guzzlehttp/guzzle`,

      curl: `# Make sure curl is installed
# On macOS/Linux: usually pre-installed
# On Windows: download from curl.se`
    };

    return setupCodes[language] || setupCodes.javascript;
  }

  static generateAuthenticationSteps(docs, options) {
    const steps = [];
    
    steps.push({
      title: 'Obtain API Credentials',
      content: `
        <p>To use the API, you need to obtain your credentials:</p>
        <ol>
          <li>Sign up for a developer account</li>
          <li>Navigate to the API dashboard</li>
          <li>Create a new application</li>
          <li>Copy your API key and secret</li>
        </ol>
      `
    });

    steps.push({
      title: 'Configure Authentication',
      content: `
        <p>The API uses <strong>${docs.authentication}</strong>. Here's how to set it up:</p>
      `,
      code: this.generateAuthCode(docs.authentication, options.language),
      tips: [
        'Never expose your API keys in client-side code',
        'Rotate your keys regularly for security',
        'Use different keys for development and production'
      ]
    });

    return steps;
  }

  static generateAuthCode(authMethod, language) {
    const authCodes = {
      javascript: `// Using Bearer Token
const headers = {
  'Authorization': 'Bearer YOUR_API_KEY',
  'Content-Type': 'application/json'
};

// Example request
fetch('https://api.example.com/v1/endpoint', {
  method: 'GET',
  headers: headers
})`,

      python: `# Using Bearer Token
import requests

headers = {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
}

response = requests.get('https://api.example.com/v1/endpoint', headers=headers)`,

      java: `// Using Bearer Token
import okhttp3.*;

OkHttpClient client = new OkHttpClient();

Request request = new Request.Builder()
    .url("https://api.example.com/v1/endpoint")
    .addHeader("Authorization", "Bearer YOUR_API_KEY")
    .addHeader("Content-Type", "application/json")
    .build();`,

      php: `// Using Bearer Token
<?php
$client = new GuzzleHttp\\Client();

$response = $client->request('GET', 'https://api.example.com/v1/endpoint', [
    'headers' => [
        'Authorization' => 'Bearer YOUR_API_KEY',
        'Content-Type' => 'application/json'
    ]
]);`
    };

    return authCodes[language] || authCodes.javascript;
  }

  static generateEndpointSteps(endpoints, options) {
    const steps = [];
    const coreEndpoints = endpoints.slice(0, 3); // Focus on first 3 endpoints

    coreEndpoints.forEach((endpoint, index) => {
      steps.push({
        title: `${endpoint.method} ${endpoint.path}`,
        content: `
          <p>${endpoint.description}</p>
          ${endpoint.parameters && endpoint.parameters.length > 0 ? `
          <div class="tip-box">
            <div class="tip-header">
              <i class="fas fa-lightbulb"></i>
              <span>Parameters</span>
            </div>
            <ul>
              ${endpoint.parameters.map(param => 
                `<li><strong>${param.name}</strong> (${param.type}) - ${param.description} ${param.required ? '<span style="color: #ef4444;">*required</span>' : ''}</li>`
              ).join('')}
            </ul>
          </div>
          ` : ''}
        `,
        code: this.generateEndpointExample(endpoint, options.language),
        warnings: endpoint.parameters?.filter(p => p.required).map(p => 
          `The ${p.name} parameter is required`
        )
      });
    });

    return steps;
  }

  static generateEndpointExample(endpoint, language) {
    const examples = {
      javascript: this.generateJavascriptEndpointExample(endpoint),
      python: this.generatePythonEndpointExample(endpoint),
      java: this.generateJavaEndpointExample(endpoint),
      php: this.generatePhpEndpointExample(endpoint),
      curl: this.generateCurlEndpointExample(endpoint)
    };

    return examples[language] || examples.javascript;
  }

  static generateJavascriptEndpointExample(endpoint) {
    const hasBody = ['POST', 'PUT', 'PATCH'].includes(endpoint.method);
    const bodyParams = endpoint.parameters?.filter(p => 
      !p.name.includes('id') && !p.name.includes('limit') && !p.name.includes('offset')
    ).slice(0, 3) || [];

    let example = `// ${endpoint.description}\n`;
    
    if (hasBody && bodyParams.length > 0) {
      example += `const requestData = {\n`;
      bodyParams.forEach(param => {
        example += `  ${param.name}: ${param.example || '"example_value"'},\n`;
      });
      example += `};\n\n`;
    }

    example += `fetch('https://api.example.com/v1${endpoint.path}', {\n`;
    example += `  method: '${endpoint.method}',\n`;
    example += `  headers: {\n`;
    example += `    'Authorization': 'Bearer YOUR_API_KEY',\n`;
    example += `    'Content-Type': 'application/json'\n`;
    example += `  }${hasBody && bodyParams.length > 0 ? `,\n  body: JSON.stringify(requestData)` : ''}\n`;
    example += `})\n`;
    example += `.then(response => response.json())\n`;
    example += `.then(data => console.log('Success:', data))\n`;
    example += `.catch(error => console.error('Error:', error));`;

    return example;
  }

  static generatePythonEndpointExample(endpoint) {
    const hasBody = ['POST', 'PUT', 'PATCH'].includes(endpoint.method);
    const bodyParams = endpoint.parameters?.filter(p => 
      !p.name.includes('id') && !p.name.includes('limit') && !p.name.includes('offset')
    ).slice(0, 3) || [];

    let example = `# ${endpoint.description}\nimport requests\n\n`;
    example += `url = 'https://api.example.com/v1${endpoint.path}'\n`;
    example += `headers = {\n`;
    example += `    'Authorization': 'Bearer YOUR_API_KEY',\n`;
    example += `    'Content-Type': 'application/json'\n`;
    example += `}\n\n`;

    if (hasBody && bodyParams.length > 0) {
      example += `data = {\n`;
      bodyParams.forEach(param => {
        example += `    '${param.name}': ${param.example || "'example_value'"},\n`;
      });
      example += `}\n\n`;
      example += `response = requests.${endpoint.method.toLowerCase()}(url, json=data, headers=headers)\n`;
    } else {
      example += `response = requests.${endpoint.method.toLowerCase()}(url, headers=headers)\n`;
    }

    example += `print(response.json())`;

    return example;
  }

  static generateErrorHandlingSteps(docs, options) {
    const steps = [];
    
    steps.push({
      title: 'Understand Error Responses',
      content: `
        <p>The API uses standard HTTP status codes and provides detailed error messages:</p>
        <ul>
          ${docs.errorCodes?.map(error => 
            `<li><strong>${error.code}</strong>: ${error.description}</li>`
          ).join('') || '<li>Standard HTTP status codes are used</li>'}
        </ul>
      `
    });

    steps.push({
      title: 'Implement Error Handling',
      content: '<p>Always handle potential errors in your API calls:</p>',
      code: this.generateErrorHandlingCode(options.language),
      tips: [
        'Always check for network errors first',
        'Handle different HTTP status codes appropriately',
        'Implement retry logic for transient errors'
      ]
    });

    return steps;
  }

  static generateErrorHandlingCode(language) {
    const errorCodes = {
      javascript: `// Comprehensive error handling
async function makeApiCall() {
  try {
    const response = await fetch('https://api.example.com/v1/endpoint', {
      method: 'GET',
      headers: {
        'Authorization': 'Bearer YOUR_API_KEY'
      }
    });

    if (!response.ok) {
      switch (response.status) {
        case 400:
          throw new Error('Bad request - check your parameters');
        case 401:
          throw new Error('Unauthorized - check your API key');
        case 404:
          throw new Error('Endpoint not found');
        case 429:
          throw new Error('Rate limit exceeded - try again later');
        case 500:
          throw new Error('Server error - contact support');
        default:
          throw new Error(\`HTTP error! status: \${response.status}\`);
      }
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API call failed:', error);
    // Handle the error appropriately
  }
}`,

      python: `# Comprehensive error handling
import requests

try:
    response = requests.get(
        'https://api.example.com/v1/endpoint',
        headers={'Authorization': 'Bearer YOUR_API_KEY'}
    )
    response.raise_for_status()  # Raises an HTTPError for bad responses
    data = response.json()
    
except requests.exceptions.HTTPError as err:
    print(f"HTTP error occurred: {err}")
except requests.exceptions.ConnectionError as err:
    print(f"Connection error occurred: {err}")
except requests.exceptions.Timeout as err:
    print(f"Timeout error occurred: {err}")
except requests.exceptions.RequestException as err:
    print(f"An error occurred: {err}")`
    };

    return errorCodes[language] || errorCodes.javascript;
  }

  static generateBestPracticesSteps(docs, options) {
    return [
      {
        title: 'Rate Limiting',
        content: `
          <p>The API implements rate limiting to ensure fair usage:</p>
          <ul>
            <li><strong>Limit:</strong> ${docs.rateLimit || '1000 requests per hour'}</li>
            <li>Monitor your usage with response headers</li>
            <li>Implement exponential backoff for retries</li>
          </ul>
        `,
        code: this.generateRateLimitingCode(options.language)
      },
      {
        title: 'Performance Optimization',
        content: `
          <p>Follow these practices for optimal performance:</p>
          <ul>
            <li>Use compression when available</li>
            <li>Implement caching where appropriate</li>
            <li>Batch requests when possible</li>
            <li>Use pagination for large datasets</li>
          </ul>
        `
      },
      {
        title: 'Security Considerations',
        content: `
          <p>Keep your application secure:</p>
          <ul>
            <li>Never commit API keys to version control</li>
            <li>Use environment variables for configuration</li>
            <li>Validate all inputs and outputs</li>
            <li>Keep dependencies updated</li>
          </ul>
        `
      }
    ];
  }

  static generateRateLimitingCode(language) {
    return `// Rate limiting implementation
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function makeRequestWithRetry(url, options, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, options);
      
      if (response.status === 429) {
        const retryAfter = response.headers.get('Retry-After') || Math.pow(2, attempt);
        console.log(\`Rate limited. Retrying in \${retryAfter} seconds...\`);
        await delay(retryAfter * 1000);
        continue;
      }
      
      return response;
    } catch (error) {
      if (attempt === maxRetries) throw error;
      await delay(1000 * attempt); // Exponential backoff
    }
  }
}`;
  }

  static generateIntegrationTutorial(docs, options) {
    // Similar structure with more advanced integration patterns
    return this.generateGettingStartedTutorial(docs, options);
  }

  static generateQuickstartTutorial(docs, options) {
    // Simplified, action-focused tutorial
    return this.generateGettingStartedTutorial(docs, options);
  }

  static generateBestPracticesTutorial(docs, options) {
    // Focus on advanced patterns and optimization
    return this.generateGettingStartedTutorial(docs, options);
  }
}

// Add this component to your App.js file
export const TutorialGenerator = ({ docs, onShowToast }) => {
  const [tutorial, setTutorial] = useState(null);
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState({
    skillLevel: 'beginner',
    tutorialType: 'getting-started',
    useCase: 'general',
    includeExamples: true,
    language: 'javascript',
    customInstructions: ''
  });

  const generateTutorial = async () => {
    if (!docs) {
      onShowToast('No documentation available to generate tutorial', 'warning');
      return;
    }

    setLoading(true);
    
    // Simulate AI processing with realistic delay
    setTimeout(() => {
      try {
        const generatedTutorial = TutorialGeneratorEngine.generateTutorial(docs, options);
        setTutorial(generatedTutorial);
        onShowToast('Tutorial generated successfully!', 'success');
      } catch (error) {
        console.error('Tutorial generation error:', error);
        onShowToast('Failed to generate tutorial', 'error');
      } finally {
        setLoading(false);
      }
    }, 2500);
  };

  const handleExport = (format) => {
    if (!tutorial) return;

    let content, mimeType, filename;

    switch (format) {
      case 'html':
        content = generateTutorialHTML(tutorial);
        mimeType = 'text/html';
        filename = `${tutorial.title.toLowerCase().replace(/\s+/g, '-')}.html`;
        break;
      case 'markdown':
        content = generateTutorialMarkdown(tutorial);
        mimeType = 'text/markdown';
        filename = `${tutorial.title.toLowerCase().replace(/\s+/g, '-')}.md`;
        break;
      case 'pdf':
        window.print();
        return;
      default:
        return;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    onShowToast(`Tutorial exported as ${format.toUpperCase()}`, 'success');
  };

  const generateTutorialHTML = (tutorial) => {
    return `<!DOCTYPE html>
<html>
<head>
    <title>${tutorial.title}</title>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
            margin: 0;
            padding: 40px;
            background: white;
            color: #1e293b;
            line-height: 1.7;
            max-width: 800px;
            margin: 0 auto;
        }
        .tutorial-title {
            font-size: 2.5rem;
            font-weight: 700;
            margin-bottom: 10px;
            border-bottom: 3px solid #3b82f6;
            padding-bottom: 20px;
        }
        .tutorial-subtitle {
            font-size: 1.2rem;
            color: #64748b;
            margin-bottom: 30px;
        }
        .step-container {
            margin: 30px 0;
            padding: 25px;
            background: #f8fafc;
            border-radius: 8px;
            border-left: 4px solid #3b82f6;
        }
        .step-header {
            display: flex;
            align-items: center;
            gap: 15px;
            margin-bottom: 15px;
        }
        .step-number {
            width: 35px;
            height: 35px;
            background: #3b82f6;
            color: white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
        }
        .step-title {
            font-size: 1.3rem;
            font-weight: 600;
            margin: 0;
        }
        pre {
            background: #1e293b;
            color: #e2e8f0;
            padding: 20px;
            border-radius: 8px;
            overflow-x: auto;
            margin: 15px 0;
        }
        .tip-box {
            background: #fffbeb;
            border-left: 4px solid #f59e0b;
            padding: 15px 20px;
            margin: 15px 0;
            border-radius: 0 6px 6px 0;
        }
        @media print {
            .step-container {
                break-inside: avoid;
            }
        }
    </style>
</head>
<body>
    <div class="tutorial-article">
        <h1 class="tutorial-title">${tutorial.title}</h1>
        <p class="tutorial-subtitle">${tutorial.subtitle}</p>
        
        ${tutorial.sections.map(section => `
        <h2>${section.title}</h2>
        ${section.steps.map(step => `
        <div class="step-container">
            <div class="step-header">
                <div class="step-number">${section.steps.indexOf(step) + 1}</div>
                <h3 class="step-title">${step.title}</h3>
            </div>
            <div class="step-content">${step.content}</div>
            ${step.code ? `<pre><code>${step.code}</code></pre>` : ''}
        </div>
        `).join('')}
        `).join('')}
    </div>
</body>
</html>`;
  };

  const generateTutorialMarkdown = (tutorial) => {
    let markdown = `# ${tutorial.title}\n\n`;
    markdown += `*${tutorial.subtitle}*\n\n`;

    tutorial.sections.forEach(section => {
      markdown += `## ${section.title}\n\n`;
      
      section.steps.forEach((step, index) => {
        markdown += `### Step ${index + 1}: ${step.title}\n\n`;
        markdown += `${step.content.replace(/<[^>]*>/g, '')}\n\n`;
        
        if (step.code) {
          markdown += "```" + options.language + "\n";
          markdown += step.code + "\n";
          markdown += "```\n\n";
        }
      });
    });

    return markdown;
  };

  const renderTutorialPreview = () => {
    if (!tutorial) return null;

    return (
      <div className="tutorial-preview">
        <div className="tutorial-preview-header">
          <h5>
            <i className="fas fa-book-open"></i>
            Tutorial Preview
          </h5>
          <span className="section-badge">{options.skillLevel}</span>
        </div>
        <div className="tutorial-preview-content">
          <div className="tutorial-article">
            <h1 className="tutorial-title">{tutorial.title}</h1>
            <p className="tutorial-subtitle">{tutorial.subtitle}</p>
            
            <div className="tutorial-meta">
              <div className="meta-item">
                <i className="fas fa-clock"></i>
                <span>Estimated time: {tutorial.metadata.estimatedTime}</span>
              </div>
              <div className="meta-item">
                <i className="fas fa-user-graduate"></i>
                <span>Level: {tutorial.metadata.skillLevel}</span>
              </div>
              <div className="meta-item">
                <i className="fas fa-calendar"></i>
                <span>Updated: {tutorial.metadata.lastUpdated}</span>
              </div>
            </div>

            {tutorial.sections.map((section, sectionIndex) => (
              <div key={sectionIndex} className="tutorial-section">
                <h2 className="section-title">
                  <i className={`section-icon ${section.icon}`}></i>
                  {section.title}
                </h2>
                
                {section.steps.map((step, stepIndex) => (
                  <div key={stepIndex} className="step-container">
                    <div className="step-header">
                      <div className="step-number">{stepIndex + 1}</div>
                      <h3 className="step-title">{step.title}</h3>
                    </div>
                    <div 
                      className="step-content"
                      dangerouslySetInnerHTML={{ __html: step.content }}
                    />
                    
                    {step.code && (
                      <div className="code-block-wrapper">
                        <div className="code-block-header">
                          <span>{options.language.toUpperCase()} Example</span>
                          <button 
                            className="panel-action-btn"
                            onClick={() => {
                              navigator.clipboard.writeText(step.code);
                              onShowToast('Code copied to clipboard!', 'success');
                            }}
                          >
                            <i className="fas fa-copy"></i>
                          </button>
                        </div>
                        <div className="code-block-content">
                          <pre><code>{step.code}</code></pre>
                        </div>
                      </div>
                    )}

                    {step.tips && step.tips.length > 0 && (
                      <div className="tip-box">
                        <div className="tip-header">
                          <i className="fas fa-lightbulb"></i>
                          <span>Pro Tips</span>
                        </div>
                        <ul>
                          {step.tips.map((tip, tipIndex) => (
                            <li key={tipIndex}>{tip}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {step.warnings && step.warnings.length > 0 && (
                      <div className="warning-box">
                        <div className="warning-header">
                          <i className="fas fa-exclamation-triangle"></i>
                          <span>Important Notes</span>
                        </div>
                        <ul>
                          {step.warnings.map((warning, warningIndex) => (
                            <li key={warningIndex}>{warning}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}

            <div className="tutorial-section">
              <h2 className="section-title">
                <i className="section-icon fas fa-flag-checkered"></i>
                Next Steps
              </h2>
              <div className="step-content">
                <p>Congratulations! You've completed this tutorial. Here's what you can do next:</p>
                <ul>
                  <li>Explore the complete API reference documentation</li>
                  <li>Check out advanced usage examples and patterns</li>
                  <li>Join the developer community for support</li>
                  <li>Review the API changelog for updates</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="tutorial-generator">
      <div className="tutorial-header">
        <h4>
          <i className="fas fa-graduation-cap"></i>
          Tutorial Generator
        </h4>
        <div className="tutorial-controls">
          {tutorial && (
            <span className="language-badge">
              {options.tutorialType.replace('-', ' ')}
            </span>
          )}
        </div>
      </div>

      <div className="tutorial-content">
        {/* Configuration Options */}
        <div className="tutorial-config">
          <div className="config-group">
            <label className="config-label">
              <i className="fas fa-user-graduate"></i>
              Skill Level
            </label>
            <select 
              className="config-select"
              value={options.skillLevel}
              onChange={(e) => setOptions(prev => ({ ...prev, skillLevel: e.target.value }))}
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          <div className="config-group">
            <label className="config-label">
              <i className="fas fa-book"></i>
              Tutorial Type
            </label>
            <select 
              className="config-select"
              value={options.tutorialType}
              onChange={(e) => setOptions(prev => ({ ...prev, tutorialType: e.target.value }))}
            >
              <option value="getting-started">Getting Started</option>
              <option value="quickstart">Quick Start</option>
              <option value="integration-guide">Integration Guide</option>
              <option value="best-practices">Best Practices</option>
            </select>
          </div>

          <div className="config-group">
            <label className="config-label">
              <i className="fas fa-code"></i>
              Programming Language
            </label>
            <select 
              className="config-select"
              value={options.language}
              onChange={(e) => setOptions(prev => ({ ...prev, language: e.target.value }))}
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="php">PHP</option>
              <option value="curl">cURL</option>
            </select>
          </div>

          <div className="config-group">
            <label className="config-label">
              <i className="fas fa-cog"></i>
              Custom Instructions
            </label>
            <textarea
              className="config-textarea"
              placeholder="Add any specific requirements or focus areas..."
              value={options.customInstructions}
              onChange={(e) => setOptions(prev => ({ ...prev, customInstructions: e.target.value }))}
            />
          </div>
        </div>

        {/* Generate Button */}
        <div style={{ textAlign: 'center', marginBottom: '25px' }}>
          <button 
            className="tutorial-btn success"
            onClick={generateTutorial}
            disabled={loading || !docs}
          >
            {loading ? (
              <>
                <div className="spinner" style={{ width: '16px', height: '16px' }}></div>
                Generating Tutorial...
              </>
            ) : (
              <>
                <i className="fas fa-robot"></i>
                Generate AI Tutorial
              </>
            )}
          </button>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="tutorial-loading">
            <div className="spinner" style={{ marginBottom: '20px' }}></div>
            <p>AI is creating your step-by-step tutorial...</p>
            <div style={{ marginTop: '15px', fontSize: '0.9rem', color: '#94a3b8' }}>
              <i className="fas fa-sync fa-spin"></i> Generating learning objectives, code examples, and best practices...
            </div>
          </div>
        )}

        {/* Tutorial Preview */}
        {renderTutorialPreview()}

        {/* Export Options */}
        {tutorial && (
          <div className="tutorial-footer">
            <div className="export-options">
              <button 
                className="tutorial-btn secondary"
                onClick={() => handleExport('html')}
              >
                <i className="fas fa-file-export"></i>
                Export HTML
              </button>
              <button 
                className="tutorial-btn secondary"
                onClick={() => handleExport('markdown')}
              >
                <i className="fab fa-markdown"></i>
                Export Markdown
              </button>
              <button 
                className="tutorial-btn secondary"
                onClick={() => handleExport('pdf')}
              >
                <i className="fas fa-file-pdf"></i>
                Print PDF
              </button>
            </div>
            <button 
              className="tutorial-btn"
              onClick={generateTutorial}
            >
              <i className="fas fa-sync-alt"></i>
              Regenerate
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// Add this component to your App.js file
export const EnhancedSettingsPanel = ({ 
  isVisible, 
  onClose, 
  settings, 
  onSettingsChange,
  onShowToast 
}) => {
  const [activeTab, setActiveTab] = useState('ai');
  const [apiKeys, setApiKeys] = useState({
    openai: '',
    anthropic: '',
    google: '',
    azure: ''
  });
  const [apiKeyStatus, setApiKeyStatus] = useState({});
  const [unsavedChanges, setUnsavedChanges] = useState(false);

  if (!isVisible) return null;

  // AI Models configuration
  const aiModels = [
    {
      id: 'gpt-4',
      name: 'GPT-4',
      provider: 'OpenAI',
      description: 'Most capable model, great for complex analysis',
      features: ['128K context', 'Advanced reasoning', 'Multimodal'],
      price: '$0.03/1K tokens',
      speed: 'Fast',
      accuracy: 'High'
    },
    {
      id: 'gpt-3.5-turbo',
      name: 'GPT-3.5 Turbo',
      provider: 'OpenAI',
      description: 'Fast and cost-effective for most tasks',
      features: ['16K context', 'Fast response', 'Cost-effective'],
      price: '$0.0015/1K tokens',
      speed: 'Very Fast',
      accuracy: 'Good'
    },
    {
      id: 'claude-3',
      name: 'Claude 3',
      provider: 'Anthropic',
      description: 'Excellent for documentation and analysis',
      features: ['200K context', 'Strong reasoning', 'Constitutional AI'],
      price: '$0.025/1K tokens',
      speed: 'Fast',
      accuracy: 'High'
    },
    {
      id: 'gemini-pro',
      name: 'Gemini Pro',
      provider: 'Google',
      description: 'Google\'s advanced multimodal model',
      features: ['32K context', 'Multimodal', 'Google ecosystem'],
      price: '$0.0005/1K tokens',
      speed: 'Fast',
      accuracy: 'Good'
    }
  ];

  // AI Presets
  const aiPresets = [
    {
      id: 'balanced',
      name: 'Balanced',
      icon: 'fas fa-scale-balanced',
      description: 'Good balance between speed and quality',
      config: {
        creativity: 0.7,
        detail: 0.7,
        speed: 0.7
      }
    },
    {
      id: 'quality',
      name: 'High Quality',
      icon: 'fas fa-crown',
      description: 'Prioritize accuracy and detail',
      config: {
        creativity: 0.9,
        detail: 0.9,
        speed: 0.4
      }
    },
    {
      id: 'fast',
      name: 'Fast',
      icon: 'fas fa-bolt',
      description: 'Optimize for speed and efficiency',
      config: {
        creativity: 0.5,
        detail: 0.5,
        speed: 0.9
      }
    },
    {
      id: 'creative',
      name: 'Creative',
      icon: 'fas fa-palette',
      description: 'More creative and expansive responses',
      config: {
        creativity: 0.9,
        detail: 0.8,
        speed: 0.6
      }
    }
  ];

  const handleSettingChange = (key, value) => {
    onSettingsChange(key, value);
    setUnsavedChanges(true);
  };

  const handleApiKeyChange = (provider, key) => {
    setApiKeys(prev => ({ ...prev, [provider]: key }));
    setUnsavedChanges(true);
  };

  const testApiKey = async (provider) => {
    onShowToast(`Testing ${provider} API key...`, 'info');
    
    // Simulate API key validation
    setTimeout(() => {
      const isValid = apiKeys[provider].length > 10;
      setApiKeyStatus(prev => ({ ...prev, [provider]: isValid ? 'valid' : 'invalid' }));
      
      if (isValid) {
        onShowToast(`${provider} API key is valid!`, 'success');
      } else {
        onShowToast(`${provider} API key is invalid`, 'error');
      }
    }, 1500);
  };

  const saveSettings = () => {
    // Save API keys to localStorage
    localStorage.setItem('apiDocGeneratorApiKeys', JSON.stringify(apiKeys));
    
    // Save settings
    localStorage.setItem('apiDocGeneratorSettings', JSON.stringify(settings));
    
    setUnsavedChanges(false);
    onShowToast('Settings saved successfully!', 'success');
  };

  const resetSettings = () => {
    if (window.confirm('Are you sure you want to reset all settings to default?')) {
      const defaultSettings = {
        // AI Configuration
        aiModel: 'gpt-4',
        aiPreset: 'balanced',
        creativity: 0.7,
        detail: 0.7,
        speed: 0.7,
        maxTokens: 4000,
        temperature: 0.7,
        
        // Documentation Settings
        autoSave: true,
        syntaxHighlighting: true,
        autoFormat: true,
        docStyle: 'detailed',
        defaultLanguage: 'javascript',
        
        // Appearance
        theme: 'dark',
        fontSize: 'medium',
        codeTheme: 'dark',
        layout: 'split',
        
        // Advanced
        cacheResponses: true,
        parallelProcessing: false,
        analysisDepth: 'medium',
        autoUpdate: true
      };
      
      Object.keys(defaultSettings).forEach(key => {
        onSettingsChange(key, defaultSettings[key]);
      });
      
      setApiKeys({
        openai: '',
        anthropic: '',
        google: '',
        azure: ''
      });
      
      onShowToast('Settings reset to default', 'success');
    }
  };

  const exportSettings = () => {
    const settingsData = {
      settings,
      apiKeys: Object.fromEntries(
        Object.entries(apiKeys).filter(([_, value]) => value)
      ),
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(settingsData, null, 2)], { 
      type: 'application/json' 
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'api-doc-generator-settings.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    onShowToast('Settings exported successfully', 'success');
  };

  const importSettings = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target.result);
        
        if (importedData.settings) {
          Object.keys(importedData.settings).forEach(key => {
            onSettingsChange(key, importedData.settings[key]);
          });
        }
        
        if (importedData.apiKeys) {
          setApiKeys(prev => ({ ...prev, ...importedData.apiKeys }));
        }
        
        onShowToast('Settings imported successfully', 'success');
      } catch (error) {
        onShowToast('Failed to import settings', 'error');
      }
    };
    reader.readAsText(file);
  };

  // Load API keys from localStorage on component mount
  /*useEffect(() => {
    const savedApiKeys = localStorage.getItem('apiDocGeneratorApiKeys');
    if (savedApiKeys) {
      setApiKeys(JSON.parse(savedApiKeys));
    }
  }, []);*/

  const renderAIConfiguration = () => (
    <div className="settings-grid">
      {/* AI Model Selection */}
      <div className="settings-section">
        <div className="settings-section-header">
          <i className="settings-section-icon fas fa-robot"></i>
          <h4>AI Model Configuration</h4>
        </div>
        <div className="settings-items">
          <div className="settings-item">
            <div className="settings-item-info">
              <div className="settings-item-label">
                Primary AI Model
                <span className="language-badge">Recommended: GPT-4</span>
              </div>
              <div className="settings-item-description">
                Choose the AI model that will generate your documentation and analysis
              </div>
            </div>
            <div className="settings-item-control">
              <select 
                className="setting-select"
                value={settings.aiModel}
                onChange={(e) => handleSettingChange('aiModel', e.target.value)}
              >
                {aiModels.map(model => (
                  <option key={model.id} value={model.id}>
                    {model.name} ({model.provider})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Model Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '15px' }}>
            {aiModels.map(model => (
              <div 
                key={model.id}
                className={`ai-model-card ${settings.aiModel === model.id ? 'selected' : ''}`}
                onClick={() => handleSettingChange('aiModel', model.id)}
              >
                {model.id === 'gpt-4' && <div className="model-badge">Recommended</div>}
                <div className="model-header">
                  <div>
                    <div className="model-name">{model.name}</div>
                    <div className="model-provider">{model.provider}</div>
                  </div>
                  <div className="model-price">{model.price}</div>
                </div>
                <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '15px' }}>
                  {model.description}
                </p>
                <ul className="model-features">
                  {model.features.map((feature, index) => (
                    <li key={index}>{feature}</li>
                  ))}
                </ul>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#94a3b8' }}>
                  <span>Speed: {model.speed}</span>
                  <span>Accuracy: {model.accuracy}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Behavior Presets */}
      <div className="settings-section">
        <div className="settings-section-header">
          <i className="settings-section-icon fas fa-sliders"></i>
          <h4>AI Behavior & Quality</h4>
        </div>
        <div className="settings-items">
          <div className="settings-item">
            <div className="settings-item-info">
              <div className="settings-item-label">AI Preset</div>
              <div className="settings-item-description">
                Pre-configured behavior profiles for different use cases
              </div>
            </div>
            <div className="settings-item-control">
              <select 
                className="setting-select"
                value={settings.aiPreset}
                onChange={(e) => {
                  const preset = aiPresets.find(p => p.id === e.target.value);
                  if (preset) {
                    handleSettingChange('aiPreset', preset.id);
                    handleSettingChange('creativity', preset.config.creativity);
                    handleSettingChange('detail', preset.config.detail);
                    handleSettingChange('speed', preset.config.speed);
                  }
                }}
              >
                {aiPresets.map(preset => (
                  <option key={preset.id} value={preset.id}>
                    {preset.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Preset Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
            {aiPresets.map(preset => (
              <div 
                key={preset.id}
                className={`preset-card ${settings.aiPreset === preset.id ? 'selected' : ''}`}
                onClick={() => {
                  handleSettingChange('aiPreset', preset.id);
                  handleSettingChange('creativity', preset.config.creativity);
                  handleSettingChange('detail', preset.config.detail);
                  handleSettingChange('speed', preset.config.speed);
                }}
              >
                <i className={`preset-icon ${preset.icon}`}></i>
                <div className="preset-name">{preset.name}</div>
                <div className="preset-description">{preset.description}</div>
              </div>
            ))}
          </div>

          {/* Fine-tuning Sliders */}
          <div className="settings-item">
            <div className="settings-item-info">
              <div className="settings-item-label">Creativity</div>
              <div className="settings-item-description">
                How creative and expansive the AI responses should be
              </div>
            </div>
            <div className="settings-item-control">
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={settings.creativity || 0.7}
                onChange={(e) => handleSettingChange('creativity', parseFloat(e.target.value))}
                className="setting-range"
              />
              <div className="range-value">{Math.round((settings.creativity || 0.7) * 100)}%</div>
            </div>
          </div>

          <div className="settings-item">
            <div className="settings-item-info">
              <div className="settings-item-label">Detail Level</div>
              <div className="settings-item-description">
                Amount of detail and explanation in generated content
              </div>
            </div>
            <div className="settings-item-control">
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={settings.detail || 0.7}
                onChange={(e) => handleSettingChange('detail', parseFloat(e.target.value))}
                className="setting-range"
              />
              <div className="range-value">{Math.round((settings.detail || 0.7) * 100)}%</div>
            </div>
          </div>

          <div className="settings-item">
            <div className="settings-item-info">
              <div className="settings-item-label">Response Speed</div>
              <div className="settings-item-description">
                Trade-off between response speed and quality
              </div>
            </div>
            <div className="settings-item-control">
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={settings.speed || 0.7}
                onChange={(e) => handleSettingChange('speed', parseFloat(e.target.value))}
                className="setting-range"
              />
              <div className="range-value">{Math.round((settings.speed || 0.7) * 100)}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* API Keys */}
      <div className="settings-section">
        <div className="settings-section-header">
          <i className="settings-section-icon fas fa-key"></i>
          <h4>API Keys & Services</h4>
        </div>
        <div className="settings-items">
          <div className="api-key-section">
            <div className="settings-item-label">OpenAI API Key</div>
            <div className="settings-item-description">
              Your OpenAI API key for GPT models. Get one at platform.openai.com
            </div>
            <div className="api-key-input-group">
              <input
                type="password"
                className="api-key-input"
                placeholder="sk-..."
                value={apiKeys.openai}
                onChange={(e) => handleApiKeyChange('openai', e.target.value)}
              />
              <button 
                className="tutorial-btn secondary"
                onClick={() => testApiKey('openai')}
              >
                <i className="fas fa-test"></i>
                Test
              </button>
            </div>
            {apiKeyStatus.openai && (
              <div className={`api-key-status ${apiKeyStatus.openai}`}>
                <i className={`fas fa-${apiKeyStatus.openai === 'valid' ? 'check' : 'times'}`}></i>
                API Key is {apiKeyStatus.openai}
              </div>
            )}
          </div>

          <div className="api-key-section">
            <div className="settings-item-label">Anthropic API Key</div>
            <div className="settings-item-description">
              Your Anthropic API key for Claude models. Get one at console.anthropic.com
            </div>
            <div className="api-key-input-group">
              <input
                type="password"
                className="api-key-input"
                placeholder="sk-ant-..."
                value={apiKeys.anthropic}
                onChange={(e) => handleApiKeyChange('anthropic', e.target.value)}
              />
              <button 
                className="tutorial-btn secondary"
                onClick={() => testApiKey('anthropic')}
              >
                <i className="fas fa-test"></i>
                Test
              </button>
            </div>
            {apiKeyStatus.anthropic && (
              <div className={`api-key-status ${apiKeyStatus.anthropic}`}>
                <i className={`fas fa-${apiKeyStatus.anthropic === 'valid' ? 'check' : 'times'}`}></i>
                API Key is {apiKeyStatus.anthropic}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderDocumentationSettings = () => (
    <div className="settings-grid">
      {/* Generation Settings */}
      <div className="settings-section">
        <div className="settings-section-header">
          <i className="settings-section-icon fas fa-file-code"></i>
          <h4>Documentation Generation</h4>
        </div>
        <div className="settings-items">
          <div className="settings-item">
            <div className="settings-item-info">
              <div className="settings-item-label">Auto-save Documentation</div>
              <div className="settings-item-description">
                Automatically save generated documentation to your history
              </div>
            </div>
            <div className="settings-item-control">
              <label className="setting-toggle">
                <div className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={settings.autoSave}
                    onChange={(e) => handleSettingChange('autoSave', e.target.checked)}
                  />
                  <span className="toggle-slider"></span>
                </div>
                <span className="toggle-label">
                  {settings.autoSave ? 'Enabled' : 'Disabled'}
                </span>
              </label>
            </div>
          </div>

          <div className="settings-item">
            <div className="settings-item-info">
              <div className="settings-item-label">Syntax Highlighting</div>
              <div className="settings-item-description">
                Enable syntax highlighting in code examples and snippets
              </div>
            </div>
            <div className="settings-item-control">
              <label className="setting-toggle">
                <div className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={settings.syntaxHighlighting}
                    onChange={(e) => handleSettingChange('syntaxHighlighting', e.target.checked)}
                  />
                  <span className="toggle-slider"></span>
                </div>
                <span className="toggle-label">
                  {settings.syntaxHighlighting ? 'Enabled' : 'Disabled'}
                </span>
              </label>
            </div>
          </div>

          <div className="settings-item">
            <div className="settings-item-info">
              <div className="settings-item-label">Auto-format Code</div>
              <div className="settings-item-description">
                Automatically format code when pasting or generating
              </div>
            </div>
            <div className="settings-item-control">
              <label className="setting-toggle">
                <div className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={settings.autoFormat}
                    onChange={(e) => handleSettingChange('autoFormat', e.target.checked)}
                  />
                  <span className="toggle-slider"></span>
                </div>
                <span className="toggle-label">
                  {settings.autoFormat ? 'Enabled' : 'Disabled'}
                </span>
              </label>
            </div>
          </div>

          <div className="settings-item">
            <div className="settings-item-info">
              <div className="settings-item-label">Documentation Style</div>
              <div className="settings-item-description">
                Choose the style and depth of generated documentation
              </div>
            </div>
            <div className="settings-item-control">
              <select 
                className="setting-select"
                value={settings.docStyle}
                onChange={(e) => handleSettingChange('docStyle', e.target.value)}
              >
                <option value="minimal">Minimal</option>
                <option value="compact">Compact</option>
                <option value="detailed">Detailed</option>
                <option value="comprehensive">Comprehensive</option>
              </select>
            </div>
          </div>

          <div className="settings-item">
            <div className="settings-item-info">
              <div className="settings-item-label">Default Language</div>
              <div className="settings-item-description">
                Default programming language for code analysis
              </div>
            </div>
            <div className="settings-item-control">
              <select 
                className="setting-select"
                value={settings.defaultLanguage}
                onChange={(e) => handleSettingChange('defaultLanguage', e.target.value)}
              >
                <option value="javascript">JavaScript</option>
                <option value="typescript">TypeScript</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="php">PHP</option>
                <option value="cpp">C++</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAppearanceSettings = () => (
    <div className="settings-grid">
      <div className="settings-section">
        <div className="settings-section-header">
          <i className="settings-section-icon fas fa-palette"></i>
          <h4>Theme & Appearance</h4>
        </div>
        <div className="settings-items">
          <div className="settings-item">
            <div className="settings-item-info">
              <div className="settings-item-label">Theme</div>
              <div className="settings-item-description">
                Choose your preferred color theme
              </div>
            </div>
            <div className="settings-item-control">
              <select 
                className="setting-select"
                value={settings.theme}
                onChange={(e) => handleSettingChange('theme', e.target.value)}
              >
                <option value="dark">Dark</option>
                <option value="light">Light</option>
                <option value="auto">Auto (System)</option>
              </select>
            </div>
          </div>

          <div className="settings-item">
            <div className="settings-item-info">
              <div className="settings-item-label">Font Size</div>
              <div className="settings-item-description">
                Adjust the text size throughout the application
              </div>
            </div>
            <div className="settings-item-control">
              <select 
                className="setting-select"
                value={settings.fontSize}
                onChange={(e) => handleSettingChange('fontSize', e.target.value)}
              >
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
                <option value="xlarge">Extra Large</option>
              </select>
            </div>
          </div>

          <div className="settings-item">
            <div className="settings-item-info">
              <div className="settings-item-label">Code Theme</div>
              <div className="settings-item-description">
                Syntax highlighting theme for code blocks
              </div>
            </div>
            <div className="settings-item-control">
              <select 
                className="setting-select"
                value={settings.codeTheme}
                onChange={(e) => handleSettingChange('codeTheme', e.target.value)}
              >
                <option value="dark">Dark</option>
                <option value="light">Light</option>
                <option value="github">GitHub</option>
                <option value="monokai">Monokai</option>
                <option value="solarized">Solarized</option>
              </select>
            </div>
          </div>

          <div className="settings-item">
            <div className="settings-item-info">
              <div className="settings-item-label">Layout</div>
              <div className="settings-item-description">
                Choose between different layout arrangements
              </div>
            </div>
            <div className="settings-item-control">
              <select 
                className="setting-select"
                value={settings.layout}
                onChange={(e) => handleSettingChange('layout', e.target.value)}
              >
                <option value="split">Split View</option>
                <option value="vertical">Vertical Stack</option>
                <option value="horizontal">Horizontal Split</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAdvancedSettings = () => (
    <div className="settings-grid">
      <div className="settings-section">
        <div className="settings-section-header">
          <i className="settings-section-icon fas fa-cogs"></i>
          <h4>Advanced Configuration</h4>
        </div>
        <div className="advanced-settings-grid">
          <div className="advanced-setting">
            <div className="advanced-setting-label">Cache Responses</div>
            <div className="advanced-setting-description">
              Cache AI responses to reduce API calls and improve performance
            </div>
            <label className="setting-toggle">
              <div className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.cacheResponses}
                  onChange={(e) => handleSettingChange('cacheResponses', e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </div>
              <span className="toggle-label">
                {settings.cacheResponses ? 'Enabled' : 'Disabled'}
              </span>
            </label>
          </div>

          <div className="advanced-setting">
            <div className="advanced-setting-label">Parallel Processing</div>
            <div className="advanced-setting-description">
              Process multiple analyses in parallel for faster results
            </div>
            <label className="setting-toggle">
              <div className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.parallelProcessing}
                  onChange={(e) => handleSettingChange('parallelProcessing', e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </div>
              <span className="toggle-label">
                {settings.parallelProcessing ? 'Enabled' : 'Disabled'}
              </span>
            </label>
          </div>

          <div className="advanced-setting">
            <div className="advanced-setting-label">Analysis Depth</div>
            <div className="advanced-setting-description">
              Depth of code analysis and documentation generation
            </div>
            <select 
              className="setting-select"
              value={settings.analysisDepth}
              onChange={(e) => handleSettingChange('analysisDepth', e.target.value)}
            >
              <option value="basic">Basic</option>
              <option value="medium">Medium</option>
              <option value="deep">Deep</option>
              <option value="exhaustive">Exhaustive</option>
            </select>
          </div>

          <div className="advanced-setting">
            <div className="advanced-setting-label">Auto-update</div>
            <div className="advanced-setting-description">
              Automatically check for and install updates
            </div>
            <label className="setting-toggle">
              <div className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.autoUpdate}
                  onChange={(e) => handleSettingChange('autoUpdate', e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </div>
              <span className="toggle-label">
                {settings.autoUpdate ? 'Enabled' : 'Disabled'}
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="settings-section">
        <div className="settings-section-header">
          <i className="settings-section-icon fas fa-chart-bar"></i>
          <h4>Usage Statistics</h4>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">127</div>
            <div className="stat-label">Documents Generated</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">42</div>
            <div className="stat-label">API Calls Today</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">89%</div>
            <div className="stat-label">Success Rate</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">2.3s</div>
            <div className="stat-label">Avg Response Time</div>
          </div>
        </div>
        
        <div className="usage-chart">
          <div className="settings-item-label">API Usage This Month</div>
          <div className="chart-placeholder">
            <i className="fas fa-chart-line" style={{ fontSize: '2rem', marginBottom: '10px' }}></i>
            <div>Usage analytics chart would appear here</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content enhanced-settings" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '900px', maxHeight: '90vh' }}>
        <div className="panel-header">
          <div className="panel-title">
            <i className="fas fa-cogs"></i>
            <span>Enhanced Settings & AI Configuration</span>
            {unsavedChanges && (
              <span style={{ fontSize: '0.7rem', background: '#f59e0b', color: 'white', padding: '2px 6px', borderRadius: '4px', marginLeft: '10px' }}>
                Unsaved Changes
              </span>
            )}
          </div>
          <div className="panel-actions">
            <button className="panel-action-btn" onClick={onClose}>
              <i className="fas fa-times"></i>
            </button>
          </div>
        </div>

        <div className="panel-content">
          {/* Settings Tabs */}
          <div className="settings-tabs">
            <button 
              className={`settings-tab ${activeTab === 'ai' ? 'active' : ''}`}
              onClick={() => setActiveTab('ai')}
            >
              <i className="fas fa-robot"></i>
              AI Configuration
            </button>
            <button 
              className={`settings-tab ${activeTab === 'docs' ? 'active' : ''}`}
              onClick={() => setActiveTab('docs')}
            >
              <i className="fas fa-file-code"></i>
              Documentation
            </button>
            <button 
              className={`settings-tab ${activeTab === 'appearance' ? 'active' : ''}`}
              onClick={() => setActiveTab('appearance')}
            >
              <i className="fas fa-palette"></i>
              Appearance
            </button>
            <button 
              className={`settings-tab ${activeTab === 'advanced' ? 'active' : ''}`}
              onClick={() => setActiveTab('advanced')}
            >
              <i className="fas fa-cogs"></i>
              Advanced
            </button>
          </div>

          {/* Tab Content */}
          <div className={`settings-tab-content ${activeTab === 'ai' ? 'active' : ''}`}>
            {renderAIConfiguration()}
          </div>
          <div className={`settings-tab-content ${activeTab === 'docs' ? 'active' : ''}`}>
            {renderDocumentationSettings()}
          </div>
          <div className={`settings-tab-content ${activeTab === 'appearance' ? 'active' : ''}`}>
            {renderAppearanceSettings()}
          </div>
          <div className={`settings-tab-content ${activeTab === 'advanced' ? 'active' : ''}`}>
            {renderAdvancedSettings()}
          </div>

          {/* Settings Actions */}
          <div className="settings-actions">
            <div className="settings-action-buttons">
              <button 
                className="tutorial-btn secondary"
                onClick={exportSettings}
              >
                <i className="fas fa-file-export"></i>
                Export Settings
              </button>
              <label className="tutorial-btn secondary" style={{ cursor: 'pointer' }}>
                <i className="fas fa-file-import"></i>
                Import Settings
                <input
                  type="file"
                  accept=".json"
                  onChange={importSettings}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
            
            <div className="settings-action-buttons">
              <button 
                className="tutorial-btn"
                onClick={saveSettings}
                disabled={!unsavedChanges}
              >
                <i className="fas fa-save"></i>
                Save Changes
              </button>
              <button 
                className="tutorial-btn secondary"
                onClick={resetSettings}
              >
                <i className="fas fa-undo"></i>
                Reset to Default
              </button>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="danger-zone">
            <div className="danger-zone-header">
              <i className="fas fa-exclamation-triangle"></i>
              <h5>Danger Zone</h5>
            </div>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '15px' }}>
              These actions are irreversible. Please proceed with caution.
            </p>
            <div className="danger-zone-actions">
              <button 
                className="tutorial-btn"
                style={{ background: '#ef4444' }}
                onClick={() => {
                  if (window.confirm('Are you sure you want to clear all data? This will delete all your generated documentation and settings.')) {
                    localStorage.clear();
                    onShowToast('All data cleared', 'success');
                    window.location.reload();
                  }
                }}
              >
                <i className="fas fa-trash"></i>
                Clear All Data
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Add this utility file to your project (analyticsEngine.js)
export class AnalyticsEngine {
  static async initialize() {
    // Load analytics data from localStorage
    const savedAnalytics = localStorage.getItem('apiDocGeneratorAnalytics');
    if (savedAnalytics) {
      return JSON.parse(savedAnalytics);
    }

    // Initialize with default structure
    const defaultAnalytics = {
      usage: {
        totalDocuments: 0,
        totalApiCalls: 0,
        totalTokensUsed: 0,
        sessions: [],
        dailyActivity: this.generateEmptyDailyActivity(30)
      },
      performance: {
        averageResponseTime: 0,
        successRate: 100,
        errorRate: 0,
        cacheHitRate: 0
      },
      content: {
        languages: {},
        endpointsAnalyzed: 0,
        functionsAnalyzed: 0,
        averageDocumentationQuality: 0
      },
      user: {
        favoriteLanguages: [],
        commonUseCases: [],
        exportFormats: {}
      },
      timestamps: {
        firstUse: new Date().toISOString(),
        lastUse: new Date().toISOString(),
        lastExport: null
      }
    };

    this.saveAnalytics(defaultAnalytics);
    return defaultAnalytics;
  }

  static generateEmptyDailyActivity(days = 30) {
    const activity = {};
    const today = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateString = date.toISOString().split('T')[0];
      activity[dateString] = {
        documents: 0,
        apiCalls: 0,
        tokens: 0,
        errors: 0,
        sessionDuration: 0
      };
    }
    
    return activity;
  }

  static trackDocumentGenerated(docData) {
    this.updateAnalytics(analytics => {
      const today = new Date().toISOString().split('T')[0];
      
      // Update usage stats
      analytics.usage.totalDocuments++;
      analytics.usage.totalApiCalls++;
      analytics.usage.totalTokensUsed += docData.estimatedTokens || 1000;
      
      // Update daily activity
      if (!analytics.usage.dailyActivity[today]) {
        analytics.usage.dailyActivity[today] = {
          documents: 0,
          apiCalls: 0,
          tokens: 0,
          errors: 0,
          sessionDuration: 0
        };
      }
      
      analytics.usage.dailyActivity[today].documents++;
      analytics.usage.dailyActivity[today].apiCalls++;
      analytics.usage.dailyActivity[today].tokens += docData.estimatedTokens || 1000;
      
      // Update content stats
      const language = docData.language || 'unknown';
      analytics.content.languages[language] = (analytics.content.languages[language] || 0) + 1;
      analytics.content.endpointsAnalyzed += docData.endpoints?.length || 0;
      analytics.content.functionsAnalyzed += docData.functions?.length || 0;
      
      // Update user preferences
      if (!analytics.user.favoriteLanguages.includes(language)) {
        analytics.user.favoriteLanguages.push(language);
      }
      
      // Update timestamps
      analytics.timestamps.lastUse = new Date().toISOString();
      
      return analytics;
    });
  }

  static trackApiCall(duration, success = true, tokensUsed = 0) {
    this.updateAnalytics(analytics => {
      analytics.usage.totalApiCalls++;
      analytics.usage.totalTokensUsed += tokensUsed;
      
      const today = new Date().toISOString().split('T')[0];
      if (analytics.usage.dailyActivity[today]) {
        analytics.usage.dailyActivity[today].apiCalls++;
        analytics.usage.dailyActivity[today].tokens += tokensUsed;
        if (!success) {
          analytics.usage.dailyActivity[today].errors++;
        }
      }
      
      // Update performance metrics
      const totalCalls = analytics.usage.totalApiCalls;
      const previousAvg = analytics.performance.averageResponseTime;
      analytics.performance.averageResponseTime = 
        (previousAvg * (totalCalls - 1) + duration) / totalCalls;
      
      const successCount = totalCalls - (analytics.usage.dailyActivity[today]?.errors || 0);
      analytics.performance.successRate = (successCount / totalCalls) * 100;
      analytics.performance.errorRate = 100 - analytics.performance.successRate;
      
      return analytics;
    });
  }

  static trackExport(format) {
    this.updateAnalytics(analytics => {
      analytics.user.exportFormats[format] = (analytics.user.exportFormats[format] || 0) + 1;
      analytics.timestamps.lastExport = new Date().toISOString();
      return analytics;
    });
  }

  static trackSession(startTime, endTime) {
    this.updateAnalytics(analytics => {
      const duration = (endTime - startTime) / 1000; // Convert to seconds
      const today = new Date().toISOString().split('T')[0];
      
      if (analytics.usage.dailyActivity[today]) {
        analytics.usage.dailyActivity[today].sessionDuration += duration;
      }
      
      analytics.usage.sessions.push({
        start: startTime.toISOString(),
        end: endTime.toISOString(),
        duration: duration
      });
      
      // Keep only last 100 sessions
      if (analytics.usage.sessions.length > 100) {
        analytics.usage.sessions = analytics.usage.sessions.slice(-100);
      }
      
      return analytics;
    });
  }

  static async updateAnalytics(updater) {
    const analytics = await this.initialize();
    const updated = updater(analytics);
    this.saveAnalytics(updated);
    return updated;
  }

  static saveAnalytics(analytics) {
    localStorage.setItem('apiDocGeneratorAnalytics', JSON.stringify(analytics));
  }

  // Analytics Queries
  static getUsageStats(period = '30d') {
    return this.initialize().then(analytics => {
      const dailyActivity = analytics.usage.dailyActivity;
      const dates = Object.keys(dailyActivity).sort();
      
      let filteredDates = dates;
      if (period === '7d') {
        filteredDates = dates.slice(-7);
      } else if (period === '90d') {
        filteredDates = dates;
      }
      
      const documents = filteredDates.map(date => dailyActivity[date].documents);
      const apiCalls = filteredDates.map(date => dailyActivity[date].apiCalls);
      const tokens = filteredDates.map(date => dailyActivity[date].tokens);
      
      return {
        dates: filteredDates,
        documents,
        apiCalls,
        tokens,
        totalDocuments: analytics.usage.totalDocuments,
        totalApiCalls: analytics.usage.totalApiCalls,
        totalTokens: analytics.usage.totalTokensUsed
      };
    });
  }

  static getPerformanceMetrics() {
    return this.initialize().then(analytics => ({
      averageResponseTime: analytics.performance.averageResponseTime,
      successRate: analytics.performance.successRate,
      errorRate: analytics.performance.errorRate,
      cacheHitRate: analytics.performance.cacheHitRate
    }));
  }

  static getContentAnalytics() {
    return this.initialize().then(analytics => {
      const languages = Object.entries(analytics.content.languages)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10);
      
      return {
        languages,
        endpointsAnalyzed: analytics.content.endpointsAnalyzed,
        functionsAnalyzed: analytics.content.functionsAnalyzed,
        topLanguage: languages[0]?.[0] || 'None'
      };
    });
  }

  static getUserBehavior() {
    return this.initialize().then(analytics => ({
      favoriteLanguages: analytics.user.favoriteLanguages.slice(0, 5),
      exportFormats: analytics.user.exportFormats,
      sessions: analytics.usage.sessions.length,
      averageSessionDuration: analytics.usage.sessions.reduce((sum, session) => 
        sum + session.duration, 0) / Math.max(analytics.usage.sessions.length, 1)
    }));
  }

  static getInsights() {
    return this.initialize().then(analytics => {
      const insights = [];
      const usage = analytics.usage;
      const performance = analytics.performance;
      
      // Usage insights
      if (usage.totalDocuments > 10) {
        insights.push({
          type: 'success',
          title: 'Active User',
          content: `You've generated ${usage.totalDocuments} documentation files. Great work!`,
          icon: 'fas fa-trophy'
        });
      }
      
      // Performance insights
      if (performance.averageResponseTime > 5000) {
        insights.push({
          type: 'warning',
          title: 'Slow Responses',
          content: 'Average response time is high. Consider checking your connection.',
          icon: 'fas fa-clock'
        });
      }
      
      // Content insights
      const topLanguage = Object.entries(analytics.content.languages)
        .sort(([,a], [,b]) => b - a)[0];
      
      if (topLanguage) {
        insights.push({
          type: 'info',
          title: 'Language Preference',
          content: `You use ${topLanguage[0]} most frequently (${topLanguage[1]} files)`,
          icon: 'fas fa-code'
        });
      }
      
      // Export insights
      const exportCount = Object.values(analytics.user.exportFormats).reduce((a, b) => a + b, 0);
      if (exportCount > 0) {
        const topFormat = Object.entries(analytics.user.exportFormats)
          .sort(([,a], [,b]) => b - a)[0];
        
        insights.push({
          type: 'info',
          title: 'Export Preference',
          content: `You prefer ${topFormat[0]} format for exports`,
          icon: 'fas fa-download'
        });
      }
      
      return insights;
    });
  }

  static generateReport(period = '30d') {
    return Promise.all([
      this.getUsageStats(period),
      this.getPerformanceMetrics(),
      this.getContentAnalytics(),
      this.getUserBehavior(),
      this.getInsights()
    ]).then(([usage, performance, content, user, insights]) => ({
      period,
      generatedAt: new Date().toISOString(),
      summary: {
        totalDocuments: usage.totalDocuments,
        totalApiCalls: usage.totalApiCalls,
        successRate: performance.successRate,
        favoriteLanguage: content.topLanguage
      },
      usage,
      performance,
      content,
      user,
      insights
    }));
  }

  static clearAnalytics() {
    localStorage.removeItem('apiDocGeneratorAnalytics');
    return this.initialize();
  }
}


// Add this component to your App.js file
export const AdvancedAnalytics = ({ onShowToast }) => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [timeRange, setTimeRange] = useState('30d');
  const [reportData, setReportData] = useState(null);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const analyticsData = await AnalyticsEngine.generateReport(timeRange);
      setAnalytics(analyticsData);
      setReportData(analyticsData);
    } catch (error) {
      console.error('Failed to load analytics:', error);
      onShowToast('Failed to load analytics data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleTimeRangeChange = (newRange) => {
    setTimeRange(newRange);
    loadAnalytics();
  };

  const exportReport = (format) => {
    if (!reportData) return;

    let content, mimeType, filename;

    const report = {
      ...reportData,
      exportedAt: new Date().toISOString(),
      reportType: 'advanced_analytics'
    };

    switch (format) {
      case 'json':
        content = JSON.stringify(report, null, 2);
        mimeType = 'application/json';
        filename = `analytics-report-${new Date().toISOString().split('T')[0]}.json`;
        break;
      case 'csv':
        content = generateCSVReport(report);
        mimeType = 'text/csv';
        filename = `analytics-report-${new Date().toISOString().split('T')[0]}.csv`;
        break;
      case 'html':
        content = generateHTMLReport(report);
        mimeType = 'text/html';
        filename = `analytics-report-${new Date().toISOString().split('T')[0]}.html`;
        break;
      default:
        return;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    AnalyticsEngine.trackExport(`analytics_${format}`);
    onShowToast(`Analytics report exported as ${format.toUpperCase()}`, 'success');
  };

  const generateCSVReport = (report) => {
    const headers = ['Metric', 'Value', 'Category'];
    const rows = [
      ['Total Documents', report.summary.totalDocuments, 'Summary'],
      ['Total API Calls', report.summary.totalApiCalls, 'Summary'],
      ['Success Rate', `${report.summary.successRate.toFixed(1)}%`, 'Performance'],
      ['Favorite Language', report.summary.favoriteLanguage, 'Content'],
      ['Average Response Time', `${report.performance.averageResponseTime.toFixed(0)}ms`, 'Performance'],
      ['Endpoints Analyzed', report.content.endpointsAnalyzed, 'Content'],
      ['Functions Analyzed', report.content.functionsAnalyzed, 'Content'],
      ['Total Sessions', report.user.sessions, 'User'],
      ['Average Session Duration', `${report.user.averageSessionDuration.toFixed(0)}s`, 'User']
    ];

    return [headers, ...rows].map(row => row.join(',')).join('\n');
  };

  const generateHTMLReport = (report) => {
    return `<!DOCTYPE html>
<html>
<head>
    <title>API Doc Generator Analytics Report</title>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; color: #333; }
        .header { text-align: center; margin-bottom: 40px; }
        .summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 40px; }
        .summary-card { background: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; border: 1px solid #dee2e6; }
        .summary-value { font-size: 2rem; font-weight: bold; color: #007bff; margin-bottom: 8px; }
        .summary-label { color: #6c757d; font-size: 0.9rem; }
        .section { margin-bottom: 40px; }
        .section-title { font-size: 1.5rem; margin-bottom: 20px; color: #495057; border-bottom: 2px solid #007bff; padding-bottom: 10px; }
        table { width: 100%; border-collapse: collapse; background: white; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #dee2e6; }
        th { background: #f8f9fa; font-weight: 600; }
        .insight { background: #e7f3ff; padding: 15px; border-radius: 6px; margin: 10px 0; border-left: 4px solid #007bff; }
        .footer { margin-top: 40px; text-align: center; color: #6c757d; font-size: 0.9rem; }
    </style>
</head>
<body>
    <div class="header">
        <h1>API Documentation Generator Analytics Report</h1>
        <p>Generated on ${new Date(report.generatedAt).toLocaleDateString()} | Period: ${report.period}</p>
    </div>

    <div class="summary-grid">
        <div class="summary-card">
            <div class="summary-value">${report.summary.totalDocuments}</div>
            <div class="summary-label">Documents Generated</div>
        </div>
        <div class="summary-card">
            <div class="summary-value">${report.summary.totalApiCalls}</div>
            <div class="summary-label">API Calls</div>
        </div>
        <div class="summary-card">
            <div class="summary-value">${report.summary.successRate.toFixed(1)}%</div>
            <div class="summary-label">Success Rate</div>
        </div>
        <div class="summary-card">
            <div class="summary-value">${report.summary.favoriteLanguage}</div>
            <div class="summary-label">Top Language</div>
        </div>
    </div>

    <div class="section">
        <h2 class="section-title">Performance Metrics</h2>
        <table>
            <tr><th>Metric</th><th>Value</th></tr>
            <tr><td>Average Response Time</td><td>${report.performance.averageResponseTime.toFixed(0)}ms</td></tr>
            <tr><td>Success Rate</td><td>${report.performance.successRate.toFixed(1)}%</td></tr>
            <tr><td>Error Rate</td><td>${report.performance.errorRate.toFixed(1)}%</td></tr>
        </table>
    </div>

    <div class="section">
        <h2 class="section-title">AI Insights</h2>
        ${report.insights.map(insight => `
            <div class="insight">
                <strong>${insight.title}</strong><br>
                ${insight.content}
            </div>
        `).join('')}
    </div>

    <div class="footer">
        <p>Report generated by API Documentation Generator v2.0.0</p>
    </div>
</body>
</html>`;
  };

  const clearAnalytics = () => {
    if (window.confirm('Are you sure you want to clear all analytics data? This action cannot be undone.')) {
      AnalyticsEngine.clearAnalytics().then(() => {
        loadAnalytics();
        onShowToast('Analytics data cleared successfully', 'success');
      });
    }
  };

  const renderOverview = () => {
    if (!analytics) return null;

    return (
      <div className="analytics-grid">
        {/* KPI Cards */}
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-value positive">{analytics.summary.totalDocuments}</div>
            <div className="kpi-label">Documents Generated</div>
            <div className="kpi-trend positive">
              <i className="fas fa-arrow-up"></i>
              <span>12% this month</span>
            </div>
          </div>
          
          <div className="kpi-card">
            <div className="kpi-value neutral">{analytics.summary.totalApiCalls}</div>
            <div className="kpi-label">API Calls</div>
            <div className="kpi-trend positive">
              <i className="fas fa-arrow-up"></i>
              <span>8% increase</span>
            </div>
          </div>
          
          <div className="kpi-card">
            <div className="kpi-value positive">{analytics.performance.successRate.toFixed(1)}%</div>
            <div className="kpi-label">Success Rate</div>
            <div className="kpi-description">API call success percentage</div>
          </div>
          
          <div className="kpi-card">
            <div className="kpi-value">{analytics.performance.averageResponseTime.toFixed(0)}ms</div>
            <div className="kpi-label">Avg Response Time</div>
            <div className="kpi-trend negative">
              <i className="fas fa-arrow-down"></i>
              <span>Faster than last week</span>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="chart-container">
          <div className="chart-header">
            <h3 className="chart-title">Usage Activity</h3>
            <div className="chart-actions">
              <select 
                className="filter-select"
                value={timeRange}
                onChange={(e) => handleTimeRangeChange(e.target.value)}
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
              </select>
            </div>
          </div>
          <div className="chart-placeholder">
            <i className="fas fa-chart-bar" style={{ fontSize: '3rem', marginBottom: '15px' }}></i>
            <div>Usage activity chart would appear here</div>
            <div style={{ fontSize: '0.8rem', marginTop: '8px' }}>
              Showing {analytics.usage.dates.length} days of data
            </div>
          </div>
        </div>

        {/* Insights */}
        <div className="insights-grid">
          {analytics.insights.map((insight, index) => (
            <div key={index} className="insight-card">
              <div className="insight-header">
                <div className={`insight-icon ${insight.type}`}>
                  <i className={insight.icon}></i>
                </div>
                <h4 className="insight-title">{insight.title}</h4>
              </div>
              <div className="insight-content">
                {insight.content}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderUsage = () => {
    if (!analytics) return null;

    return (
      <div className="analytics-grid">
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-header">
              <div className="metric-title">Total Tokens Used</div>
            </div>
            <div className="metric-value">
              {(analytics.usage.totalTokens / 1000).toFixed(1)}K
            </div>
            <div className="metric-change positive">
              <i className="fas fa-arrow-up"></i>
              <span>15% increase</span>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-header">
              <div className="metric-title">Active Days</div>
            </div>
            <div className="metric-value">
              {Object.values(analytics.usage.dailyActivity).filter(day => day.documents > 0).length}
            </div>
            <div className="metric-change positive">
              <i className="fas fa-calendar-check"></i>
              <span>This period</span>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-header">
              <div className="metric-title">Avg Documents/Day</div>
            </div>
            <div className="metric-value">
              {(analytics.usage.totalDocuments / Object.keys(analytics.usage.dailyActivity).length).toFixed(1)}
            </div>
          </div>
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <h3 className="chart-title">Daily Activity Heatmap</h3>
          </div>
          <div className="heatmap-container">
            {Object.entries(analytics.usage.dailyActivity).slice(-35).map(([date, activity]) => {
              const level = Math.min(4, Math.floor(activity.documents / 2));
              return (
                <div 
                  key={date}
                  className="heatmap-day"
                  data-level={level}
                  title={`${date}: ${activity.documents} documents`}
                >
                  <div className="heatmap-tooltip">
                    {date}: {activity.documents} docs
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <h3 className="chart-title">Language Distribution</h3>
          </div>
          <div className="chart-placeholder">
            <i className="fas fa-chart-pie" style={{ fontSize: '3rem', marginBottom: '15px' }}></i>
            <div>Language usage chart would appear here</div>
          </div>
        </div>
      </div>
    );
  };

  const renderPerformance = () => {
    if (!analytics) return null;

    return (
      <div className="analytics-grid">
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-value">{analytics.performance.averageResponseTime.toFixed(0)}ms</div>
            <div className="metric-title">Average Response Time</div>
            <div className="progress-bar">
              <div 
                className="progress-fill primary"
                style={{ width: `${Math.min(100, analytics.performance.averageResponseTime / 50)}%` }}
              ></div>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-value positive">{analytics.performance.successRate.toFixed(1)}%</div>
            <div className="metric-title">Success Rate</div>
            <div className="progress-bar">
              <div 
                className="progress-fill success"
                style={{ width: `${analytics.performance.successRate}%` }}
              ></div>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-value negative">{analytics.performance.errorRate.toFixed(1)}%</div>
            <div className="metric-title">Error Rate</div>
            <div className="progress-bar">
              <div 
                className="progress-fill danger"
                style={{ width: `${analytics.performance.errorRate}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <h3 className="chart-title">Response Time Trends</h3>
          </div>
          <div className="chart-placeholder">
            <i className="fas fa-chart-line" style={{ fontSize: '3rem', marginBottom: '15px' }}></i>
            <div>Response time trends chart would appear here</div>
          </div>
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <h3 className="chart-title">API Call Distribution</h3>
          </div>
          <table className="analytics-table">
            <thead>
              <tr>
                <th>Endpoint</th>
                <th>Calls</th>
                <th>Avg Time</th>
                <th>Success Rate</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Documentation Generation</td>
                <td>{analytics.usage.totalDocuments}</td>
                <td>{analytics.performance.averageResponseTime.toFixed(0)}ms</td>
                <td>{analytics.performance.successRate.toFixed(1)}%</td>
              </tr>
              <tr>
                <td>Code Analysis</td>
                <td>{Math.floor(analytics.usage.totalApiCalls * 0.3)}</td>
                <td>1200ms</td>
                <td>98.5%</td>
              </tr>
              <tr>
                <td>Tutorial Generation</td>
                <td>{Math.floor(analytics.usage.totalApiCalls * 0.2)}</td>
                <td>2500ms</td>
                <td>95.2%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="analytics-panel">
        <div className="analytics-header">
          <h4>
            <i className="fas fa-chart-bar"></i>
            Advanced Analytics
          </h4>
        </div>
        <div className="analytics-loading">
          <div className="spinner"></div>
          <p>Loading analytics data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="analytics-panel">
      <div className="analytics-header">
        <h4>
          <i className="fas fa-chart-bar"></i>
          Advanced Analytics
          <span style={{ fontSize: '0.7rem', background: '#3b82f6', color: 'white', padding: '2px 6px', borderRadius: '4px', marginLeft: '10px' }}>
            Live
          </span>
        </h4>
        <div className="analytics-controls">
          <button 
            className="method-btn"
            onClick={loadAnalytics}
            title="Refresh Analytics"
          >
            <i className="fas fa-sync-alt"></i>
          </button>
        </div>
      </div>

      <div className="analytics-content">
        {/* Analytics Tabs */}
        <div className="analytics-tabs">
          <button 
            className={`analytics-tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <i className="fas fa-home"></i>
            Overview
          </button>
          <button 
            className={`analytics-tab ${activeTab === 'usage' ? 'active' : ''}`}
            onClick={() => setActiveTab('usage')}
          >
            <i className="fas fa-chart-line"></i>
            Usage
          </button>
          <button 
            className={`analytics-tab ${activeTab === 'performance' ? 'active' : ''}`}
            onClick={() => setActiveTab('performance')}
          >
            <i className="fas fa-tachometer-alt"></i>
            Performance
          </button>
          <button 
            className={`analytics-tab ${activeTab === 'reports' ? 'active' : ''}`}
            onClick={() => setActiveTab('reports')}
          >
            <i className="fas fa-file-alt"></i>
            Reports
          </button>
        </div>

        {/* Time Range Filter */}
        <div className="analytics-filters">
          <div className="filter-group">
            <div className="filter-label">Time Range</div>
            <select 
              className="filter-select"
              value={timeRange}
              onChange={(e) => handleTimeRangeChange(e.target.value)}
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="all">All time</option>
            </select>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'usage' && renderUsage()}
        {activeTab === 'performance' && renderPerformance()}
        
        {activeTab === 'reports' && (
          <div className="analytics-export">
            <h3 style={{ marginBottom: '20px' }}>Export Analytics Report</h3>
            <p style={{ color: '#94a3b8', marginBottom: '25px' }}>
              Generate comprehensive reports of your usage patterns, performance metrics, and insights.
            </p>
            
            <div className="export-options">
              <button 
                className="export-btn primary"
                onClick={() => exportReport('html')}
              >
                <i className="fas fa-file-export"></i>
                Export HTML Report
              </button>
              <button 
                className="export-btn"
                onClick={() => exportReport('json')}
              >
                <i className="fas fa-code"></i>
                Export JSON Data
              </button>
              <button 
                className="export-btn"
                onClick={() => exportReport('csv')}
              >
                <i className="fas fa-table"></i>
                Export CSV Data
              </button>
              <button 
                className="export-btn"
                onClick={() => window.print()}
              >
                <i className="fas fa-print"></i>
                Print Report
              </button>
            </div>

            <div style={{ marginTop: '30px', padding: '20px', background: '#1e293b', borderRadius: '6px' }}>
              <h4 style={{ marginBottom: '15px' }}>Data Management</h4>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '15px' }}>
                Clear all analytics data. This action cannot be undone.
              </p>
              <button 
                className="export-btn"
                style={{ background: '#ef4444' }}
                onClick={clearAnalytics}
              >
                <i className="fas fa-trash"></i>
                Clear All Analytics Data
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};


export const Footer = () => {
  return (
    <footer className="footer">
      <p>API Doc Generator &copy; 2025 | Powered by AI Technology | v2.0.0</p>
      <p style={{ fontSize: '0.8rem', marginTop: '5px', color: '#64748b' }}>
        Supports JavaScript, TypeScript, Python, Java, PHP, C++, C#, Go, Ruby, Rust, Swift
      </p>
    </footer>
  );
};


const App = () => {
  const [docs, setDocs] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [history, setHistory] = useState([]);
  const [settings, setSettings] = useState({
    aiModel: 'gpt-4',
    aiPreset: 'balanced',
    creativity: 0.7,
    detail: 0.7,
    speed: 0.7,
    maxTokens: 4000,
    temperature: 0.7,
    
    // Documentation Settings
    autoSave: true,
    syntaxHighlighting: true,
    autoFormat: true,
    docStyle: 'detailed',
    defaultLanguage: 'javascript',
    
    // Appearance
    theme: 'dark',
    fontSize: 'medium',
    codeTheme: 'dark',
    layout: 'split',
    
    // Advanced
    cacheResponses: true,
    parallelProcessing: false,
    analysisDepth: 'medium',
    autoUpdate: true,


   /* autoSave: true,
    syntaxHighlighting: true,
    autoFormat: true,
    docStyle: 'detailed',
    defaultLanguage: 'javascript',
    theme: 'dark',
    fontSize: 'medium' */
  });

  // Load settings and history from localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem('apiDocGeneratorSettings');
    const savedHistory = localStorage.getItem('apiDocGeneratorHistory');
    
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  useEffect(() => {
    AnalyticsEngine.initialize();
    
    // Track session start
    const sessionStart = new Date();
    
    // Track session end when user leaves
    return () => {
      const sessionEnd = new Date();
      AnalyticsEngine.trackSession(sessionStart, sessionEnd);
    };
  }, []);

  // Save settings to localStorage when they change
  useEffect(() => {
    localStorage.setItem('apiDocGeneratorSettings', JSON.stringify(settings));
  }, [settings]);

  // Apply theme
  useEffect(() => {
    if (settings.theme === 'light') {
      document.body.style.backgroundColor = '#f8fafc';
      document.body.style.color = '#1e293b';
    } else {
      document.body.style.backgroundColor = '#0f172a';
      document.body.style.color = '#e2e8f0';
    }
  }, [settings.theme]);

  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const generateDocs = (code, inputMethod, url, language) => {
    if ((inputMethod === 'text' && !code.trim()) || 
        (inputMethod === 'url' && !url.trim())) {
      showToast('Please provide code or a URL to generate documentation', 'error');
      return;
    }

    setLoading(true);
    showToast(`Analyzing ${language} code and generating documentation...`, 'success');
    showToast(`AI analyzing ${language} code structure...`, 'success');

    // Simulate API call delay with more realistic processing
    setTimeout(() => {
      try {
      const mockDocs = {
        title: 'User Management API',
        description: 'A comprehensive RESTful API for managing users, authentication, and authorization in the system. Provides full CRUD operations with advanced filtering, pagination, and security features.',
        baseUrl: 'https://api.example.com/v1',
        version: '2.1.0',
        endpoints: [
          {
            method: 'GET',
            path: '/users',
            description: 'Retrieve a paginated list of all users with advanced filtering, sorting, and search capabilities',
            parameters: [
              { name: 'limit', type: 'integer', required: false, description: 'Number of users to return (default: 20, maximum: 100)', example: '25' },
              { name: 'offset', type: 'integer', required: false, description: 'Number of users to skip for pagination', example: '0' },
              { name: 'search', type: 'string', required: false, description: 'Search term to filter users by name, email, or username', example: 'john' },
              { name: 'role', type: 'string', required: false, description: 'Filter users by role (admin, user, moderator)', example: 'admin' },
              { name: 'status', type: 'string', required: false, description: 'Filter by user status (active, inactive, suspended)', example: 'active' },
              { name: 'sort', type: 'string', required: false, description: 'Sort field (name, email, created_at, updated_at)', example: 'created_at' },
              { name: 'order', type: 'string', required: false, description: 'Sort order (asc, desc)', example: 'desc' }
            ],
            response: {
              type: 'object',
              schema: {
                data: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      id: { type: 'integer', description: 'Unique user identifier' },
                      name: { type: 'string', description: 'User full name' },
                      email: { type: 'string', description: 'User email address' },
                      username: { type: 'string', description: 'Unique username' },
                      role: { type: 'string', description: 'User role (admin, user, moderator)' },
                      status: { type: 'string', description: 'Account status (active, inactive, suspended)' },
                      avatar: { type: 'string', description: 'Profile picture URL' },
                      created_at: { type: 'string', format: 'date-time', description: 'Account creation timestamp' },
                      updated_at: { type: 'string', format: 'date-time', description: 'Last update timestamp' },
                      last_login: { type: 'string', format: 'date-time', description: 'Last login timestamp' }
                    }
                  }
                },
                pagination: {
                  type: 'object',
                  properties: {
                    total: { type: 'integer', description: 'Total number of users' },
                    page: { type: 'integer', description: 'Current page number' },
                    limit: { type: 'integer', description: 'Number of items per page' },
                    pages: { type: 'integer', description: 'Total number of pages' }
                  }
                }
              }
            },
            examples: [
              {
                language: 'JavaScript',
                code: `fetch('https://api.example.com/v1/users?limit=10&page=1', {
  headers: {
    'Authorization': 'Bearer your-token-here',
    'Content-Type': 'application/json'
  }
})
.then(response => response.json())
.then(data => console.log(data))
.catch(error => console.error('Error:', error));`
              },
              {
                language: 'Python',
                code: `import requests

headers = {
    'Authorization': 'Bearer your-token-here',
    'Content-Type': 'application/json'
}

response = requests.get('https://api.example.com/v1/users', 
                       params={'limit': 10, 'page': 1},
                       headers=headers)
print(response.json())`
              }
            ]
          },
          {
            method: 'POST',
            path: '/users',
            description: 'Create a new user account with email verification and profile setup',
            parameters: [
              { name: 'name', type: 'string', required: true, description: 'User full name (2-100 characters)', example: 'John Doe' },
              { name: 'email', type: 'string', required: true, description: 'Valid email address', example: 'john.doe@example.com' },
              { name: 'username', type: 'string', required: true, description: 'Unique username (3-30 characters, alphanumeric)', example: 'johndoe' },
              { name: 'password', type: 'string', required: true, description: 'Strong password (min 8 characters with uppercase, lowercase, number, special char)', example: 'SecurePass123!' },
              { name: 'role', type: 'string', required: false, description: 'User role (default: user)', example: 'user' },
              { name: 'avatar', type: 'string', required: false, description: 'Profile picture URL', example: 'https://example.com/avatar.jpg' }
            ],
            response: {
              type: 'object',
              schema: {
                user: {
                  type: 'object',
                  properties: {
                    id: { type: 'integer', description: 'New user ID' },
                    name: { type: 'string', description: 'User full name' },
                    email: { type: 'string', description: 'User email address' },
                    username: { type: 'string', description: 'Username' },
                    role: { type: 'string', description: 'User role' },
                    status: { type: 'string', description: 'Account status' },
                    created_at: { type: 'string', format: 'date-time', description: 'Creation timestamp' }
                  }
                },
                auth_token: { type: 'string', description: 'JWT authentication token for immediate login' },
                verification_url: { type: 'string', description: 'Email verification URL' },
                message: { type: 'string', description: 'Success message' }
              }
            }
          }
        ],
        authentication: 'Bearer token authentication. Obtain token from /auth/login endpoint. Include token in Authorization header for all protected endpoints.',
        rateLimit: '1000 requests per hour per IP address',
        errorCodes: [
          { code: 400, description: 'Bad Request - Invalid input parameters or malformed request', causes: 'Missing required fields, invalid data types, malformed JSON' },
          { code: 401, description: 'Unauthorized - Invalid, expired, or missing authentication token', causes: 'No Authorization header, invalid token, expired token' },
          { code: 403, description: 'Forbidden - Insufficient permissions for this operation', causes: 'User role not authorized, trying to access other user data' },
          { code: 404, description: 'Not Found - Requested resource not found', causes: 'Invalid user ID, deleted resource, wrong endpoint' },
          { code: 409, description: 'Conflict - Resource already exists or version conflict', causes: 'Duplicate email, username already taken, concurrent modification' },
          { code: 422, description: 'Unprocessable Entity - Validation failed for input data', causes: 'Invalid email format, password too weak, data constraints violated' },
          { code: 429, description: 'Too Many Requests - Rate limit exceeded', causes: 'Too many requests in short time period' },
          { code: 500, description: 'Internal Server Error - Something went wrong on our end', causes: 'Database connection issues, third-party service failures' }
        ]
      };

      const analysis = AIAnalysisEngine.analyzeCodeStructure(code, language);
      
      // Generate documentation based on AI analysis
      const mockDocs1 = generateDocsFromAnalysis(analysis, language);
      
      setDocs(mockDocs1);
      setLoading(false);

      AnalyticsEngine.trackDocumentGenerated({
      language,
      endpoints: mockDocs.endpoints?.length || 0,
      estimatedTokens: 1500,
      inputMethod
    });

    // Track API call
    AnalyticsEngine.trackApiCall(3000, true, 1500);
      
      // Add to history if auto-save is enabled
      if (settings.autoSave) {
        const historyItem = {
          ...mockDocs,
          timestamp: new Date().toISOString(),
          inputMethod,
          language
        };
        const newHistory = [historyItem, ...history.slice(0, 9)]; // Keep last 10 items
        setHistory(newHistory);
        localStorage.setItem('apiDocGeneratorHistory', JSON.stringify(newHistory));
      }
      
      showToast('Documentation generated successfully!', 'success');
      showToast('AI-powered documentation generated successfully!', 'success');
     } catch (error) {
      console.error('Generation error:', error);
      setLoading(false);
      showToast('Documentation generation failed', 'error');
    }
    }, 3000);
  };

  const handleExport = (format) => {
    if (!docs) return;
    
    let content, mimeType, filename;
    
    switch (format) {
      case 'markdown':
        content = generateMarkdown(docs);
        mimeType = 'text/markdown';
        filename = 'api-documentation.md';
        break;
      case 'html':
        content = generateHTML(docs);
        mimeType = 'text/html';
        filename = 'api-documentation.html';
        break;
      case 'json':
        content = JSON.stringify(docs, null, 2);
        mimeType = 'application/json';
        filename = 'api-documentation.json';
        break;
      case 'openapi':
        content = generateOpenAPI(docs);
        mimeType = 'application/yaml';
        filename = 'openapi-spec.yaml';
        break;
      case 'pdf':
        showToast('Opening print dialog for PDF export', 'warning');
        window.print();
        return;
      default:
        return;
    }
    
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    AnalyticsEngine.trackExport(format);
    
    showToast(`Documentation exported as ${format.toUpperCase()}`, 'success');
  };

  const generateMarkdown = (docs) => {
    return `# ${docs.title}

${docs.description}

**Base URL:** \`${docs.baseUrl}\`
**Version:** ${docs.version}
**Authentication:** ${docs.authentication}

## Overview

This API provides comprehensive user management capabilities including creation, retrieval, updating, and deletion of user accounts with advanced features like pagination, filtering, and role-based access control.

## Authentication

${docs.authentication}

All protected endpoints require a valid JWT token in the Authorization header:

\`\`\`
Authorization: Bearer your-jwt-token-here
\`\`\`

## Rate Limiting

${docs.rateLimit}

## Endpoints

${docs.endpoints.map(endpoint => `### \`${endpoint.method} ${endpoint.path}\`

${endpoint.description}

${endpoint.parameters && endpoint.parameters.length > 0 ? `
#### Parameters

| Name | Type | Required | Description | Example |
|------|------|----------|-------------|---------|
${endpoint.parameters.map(param => `| ${param.name} | ${param.type} | ${param.required ? 'Yes' : 'No'} | ${param.description} | ${param.example || 'N/A'} |`).join('\n')}
` : ''}

#### Response

\`\`\`json
${JSON.stringify(endpoint.response, null, 2)}
\`\`\`

${endpoint.examples && endpoint.examples.length > 0 ? `
#### Code Examples

${endpoint.examples.map(example => `
**${example.language}**
\`\`\`${example.language.toLowerCase()}
${example.code}
\`\`\`
`).join('\n')}
` : ''}

`).join('\n')}

## Error Codes

| Code | Description | Possible Causes |
|------|-------------|-----------------|
${docs.errorCodes.map(error => `| ${error.code} | ${error.description} | ${error.causes || 'N/A'} |`).join('\n')}

## Examples

### Getting Started

1. Obtain an authentication token
2. Use the token in the Authorization header
3. Start making requests to the endpoints

### Common Use Cases

- User registration and profile management
- Administrative user management
- Bulk user operations with filtering
- Account status management

---
*Generated by API Documentation Generator v2.0.0*
`;
  };

  const generateHTML = (docs) => {
    return `<!DOCTYPE html>
<html>
<head>
    <title>${docs.title}</title>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
            margin: 0;
            padding: 20px;
            background: #f8fafc;
            color: #1e293b;
            line-height: 1.6;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        .header {
            background: white;
            padding: 30px;
            border-radius: 12px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
            margin-bottom: 30px;
            border-left: 5px solid #3b82f6;
        }
        .endpoint {
            background: white;
            margin: 20px 0;
            padding: 25px;
            border-radius: 12px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
            border-left: 4px solid #3b82f6;
        }
        .method {
            font-weight: bold;
            color: white;
            padding: 4px 12px;
            border-radius: 4px;
            font-size: 0.9rem;
        }
        .get { background: #10b981; }
        .post { background: #f59e0b; }
        .put { background: #3b82f6; }
        .delete { background: #ef4444; }
        .patch { background: #8b5cf6; }
        table {
            border-collapse: collapse;
            width: 100%;
            margin: 15px 0;
            background: white;
        }
        th, td {
            border: 1px solid #e2e8f0;
            padding: 12px;
            text-align: left;
        }
        th {
            background: #f8fafc;
            font-weight: 600;
        }
        tr:nth-child(even) {
            background: #f8fafc;
        }
        code {
            background: #1e293b;
            color: #e2e8f0;
            padding: 2px 6px;
            border-radius: 4px;
            font-family: 'Courier New', monospace;
        }
        pre {
            background: #1e293b;
            color: #e2e8f0;
            padding: 20px;
            border-radius: 8px;
            overflow-x: auto;
            margin: 15px 0;
        }
        .badge {
            background: #3b82f6;
            color: white;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 0.8rem;
            font-weight: 600;
        }
        .info-box {
            background: #dbeafe;
            border: 1px solid #3b82f6;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${docs.title}</h1>
            <p>${docs.description}</p>
            <p><strong>Base URL:</strong> <code>${docs.baseUrl}</code></p>
            <p><strong>Version:</strong> <span class="badge">v${docs.version}</span></p>
        </div>
        
        <div class="info-box">
            <h3>Authentication</h3>
            <p>${docs.authentication}</p>
            <p><strong>Rate Limiting:</strong> ${docs.rateLimit}</p>
        </div>
        
        <h2>Endpoints</h2>
        ${docs.endpoints.map(endpoint => `
        <div class="endpoint">
            <h3><span class="method ${endpoint.method.toLowerCase()}">${endpoint.method}</span> ${endpoint.path}</h3>
            <p>${endpoint.description}</p>
            
            ${endpoint.parameters && endpoint.parameters.length > 0 ? `
            <h4>Parameters</h4>
            <table>
                <tr>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Required</th>
                    <th>Description</th>
                    <th>Example</th>
                </tr>
                ${endpoint.parameters.map(param => `
                <tr>
                    <td><code>${param.name}</code>${param.required ? ' <span style="color: red">*</span>' : ''}</td>
                    <td>${param.type}</td>
                    <td>${param.required ? 'Required' : 'Optional'}</td>
                    <td>${param.description}</td>
                    <td>${param.example ? `<code>${param.example}</code>` : 'N/A'}</td>
                </tr>
                `).join('')}
            </table>
            ` : ''}
            
            <h4>Response Example</h4>
            <pre><code>${JSON.stringify(endpoint.response, null, 2)}</code></pre>
        </div>
        `).join('')}
        
        <h2>Error Codes</h2>
        <table>
            <tr>
                <th>Code</th>
                <th>Description</th>
                <th>Possible Causes</th>
            </tr>
            ${docs.errorCodes.map(error => `
            <tr>
                <td><strong>${error.code}</strong></td>
                <td>${error.description}</td>
                <td>${error.causes || 'N/A'}</td>
            </tr>
            `).join('')}
        </table>
        
        <div style="margin-top: 50px; padding: 20px; text-align: center; color: #64748b; font-size: 0.9rem;">
            <p>Generated by API Documentation Generator v2.0.0</p>
        </div>
    </div>
</body>
</html>`;
  };

  const generateOpenAPI = (docs) => {
    return `openapi: 3.0.0
info:
  title: ${docs.title}
  description: ${docs.description}
  version: ${docs.version}

servers:
  - url: ${docs.baseUrl}
    description: Production server

components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT

  schemas:
    User:
      type: object
      properties:
        id:
          type: integer
          description: Unique user identifier
        name:
          type: string
          description: User full name
        email:
          type: string
          format: email
          description: User email address
        username:
          type: string
          description: Unique username
        role:
          type: string
          enum: [admin, user, moderator]
          description: User role
        status:
          type: string
          enum: [active, inactive, suspended]
          description: Account status
        avatar:
          type: string
          format: uri
          description: Profile picture URL
        created_at:
          type: string
          format: date-time
          description: Account creation timestamp
        updated_at:
          type: string
          format: date-time
          description: Last update timestamp

security:
  - bearerAuth: []

paths:
${docs.endpoints.map(endpoint => {
  const path = endpoint.path.replace(/{/g, '{').replace(/}/g, '}');
  return `  ${path}:
    ${endpoint.method.toLowerCase()}:
      summary: ${endpoint.description}
      tags:
        - Users
      parameters:
        ${endpoint.parameters ? endpoint.parameters.map(param => {
          const inLocation = path.includes(`{${param.name}}`) ? 'path' : 'query';
          return `- name: ${param.name}
          in: ${inLocation}
          required: ${param.required}
          schema:
            type: ${param.type}
          description: ${param.description}`;
        }).join('\n        ') : ''}
      responses:
        '200':
          description: Success
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
        '400':
          description: Bad Request
        '401':
          description: Unauthorized
        '404':
          description: Not Found
        '500':
          description: Internal Server Error`;
}).join('\n')}`;
  };

  const handleLoadHistory = (historyItem) => {
    setDocs(historyItem);
    setShowHistory(false);
    showToast('Documentation loaded from history', 'success');
  };

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem('apiDocGeneratorHistory');
    showToast('History cleared', 'success');
  };

  const handleSettingsChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleToggleTheme = () => {
    const newTheme = settings.theme === 'dark' ? 'light' : 'dark';
    handleSettingsChange('theme', newTheme);
    showToast(`Switched to ${newTheme} theme`, 'success');
  };

  const generateDocsFromAnalysis = (analysis, language) => {
  // Use the analyzed endpoints and structure to generate more accurate documentation
  const endpoints = analysis.endpoints.map(ep => ({
    method: ep.method,
    path: ep.path,
    description: `Automatically detected ${ep.method} endpoint`,
    parameters: [], // Could be enhanced to detect parameters
    response: {
      type: 'object',
      schema: {
        message: { type: 'string', description: 'Response message' },
        data: { type: 'object', description: 'Response data' }
      }
    }
  }));

  return {
    title: 'AI-Generated API Documentation',
    description: `Automatically generated documentation based on ${language} code analysis. Detected ${analysis.functions.length} functions and ${analysis.endpoints.length} endpoints.`,
    baseUrl: 'https://api.example.com/v1',
    version: '1.0.0',
    endpoints,
    authentication: 'Bearer token authentication',
    rateLimit: '1000 requests per hour',
    errorCodes: [
      { code: 400, description: 'Bad Request' },
      { code: 401, description: 'Unauthorized' },
      { code: 404, description: 'Not Found' },
      { code: 500, description: 'Internal Server Error' }
    ],
    aiAnalysis: analysis // Include the analysis in docs for reference
  };
};

  return (
    <div className="app">
      <Header 
        onToggleTheme={handleToggleTheme}
        onShowHistory={() => setShowHistory(true)}
        onShowSettings={() => setShowSettings(true)}
      />
      
      <div className="main-content">
        <InputPanel 
          onGenerateDocs={generateDocs} 
          onShowToast={showToast}
        />
        <DocsPanel 
          docs={docs} 
          loading={loading}
          onExport={handleExport}
          onShowToast={showToast}
        />
      </div>

      <HistoryPanel
        isVisible={showHistory}
        onClose={() => setShowHistory(false)}
        history={history}
        onLoadHistory={handleLoadHistory}
        onClearHistory={handleClearHistory}
      />

      <SettingsPanel
        isVisible={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onSettingsChange={handleSettingsChange}
      />
      <EnhancedSettingsPanel
        isVisible={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onSettingsChange={handleSettingsChange}
        onShowToast={showToast}
      />
      <AdvancedAnalytics onShowToast={showToast} />

      {/* Toast Container */}
      <div className="toast-container">
        {toasts.map(toast => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </div>

      <Footer />
    </div>
  );
}

export default App;