import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import './User.css';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';


const User = () => {
    const [show, setShow] = useState(false);
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);
    
    const [title, setTitle] = useState('');
    const [todos, setTodos] = useState([]);
    const [message, setMessage] = useState('');
    const [color, setColor]= useState('#ffffff')

    const sendMessage = (text) => {
        setMessage(text);
        setTimeout(() => {
            setMessage('');
        }, 2000);
    };

    const loadTodos = async () => {
        try {
            const { data } = await axios.get('http://localhost:5000/api/todo');
            setTodos(data);
        } catch (error) {
            console.error('Error loading todos:', error);
        }
    };

    const addTodo = async (e) => {
        e?.preventDefault();
        if (!title.trim()) return;

        try {
            const { data } = await axios.post('http://localhost:5000/api/todo', {
                title,
                completed: false,
                color: color
            });
            setTodos([...todos, data]);
            setTitle('');
            sendMessage('Todo added successfully!');
            
            // Close the modal if it's open
            if (show) {
                handleClose();
            }
        } catch (error) {
            console.error('Error adding todo:', error);
        }
    };

    const toggleComplete = async (id, completed) => {
        try {
            const { data } = await axios.put(`http://localhost:5000/api/todo/${id}`, {
                completed: !completed
            });
            setTodos(todos.map(todo => todo._id === data._id ? data : todo));
            sendMessage('Todo updated successfully!');
        } catch (error) {
            console.error('Error updating todo:', error);
        }
    };

    const deleteTodo = async (id) => {
        try {
            await axios.delete(`http://localhost:5000/api/todo/${id}`);
            setTodos(todos.filter(todo => todo._id !== id));
            sendMessage('Todo deleted successfully!');
        } catch (error) {
            console.error('Error deleting todo:', error);
        }
    };

    // Function to calculate text color based on background color
const getContrastColor = (hexColor) => {
  // Convert hex to RGB
  const r = parseInt(hexColor.slice(1, 3), 16);
  const g = parseInt(hexColor.slice(3, 5), 16);
  const b = parseInt(hexColor.slice(5, 7), 16);
  
  // Calculate relative luminance (per ITU-R BT.709)
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  
  // Return black for light colors, white for dark colors
  return luminance > 0.6 ? '#333333' : '#ffffff';
};


    useEffect(() => {
        loadTodos();
    }, []);

    return (
        <div className="app-container">
            <div className='main-content'>
                {message && <div className="messageAlert">{message}</div>}
                <div className='header-container'>
                    <div className='header-content'>
                        <i className="fas fa-tasks me-2"></i>
                        <h2 className='m-0'>To Do List</h2>
                    </div>
                </div>

                <div className='add-todo-form'>
                    
                    <input
                        type='text'
                        className='todo-input'
                        placeholder='Add a new task'
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            addTodo(e);
                          }
                        }}
                    />
                    <input
                    type='color'
                    value={color}
                    onChange={(e)=>setColor(e.target.value)}
                    onKeyPress={(e)=>e.key==='Enter'&&addTodo(e)}
                    />
                    <button className='add-button' onClick={addTodo}>
                        Add
                    </button>
                </div>

                <div className='sticky-notes-container'>
                    {todos.map((todo) => (
                        <div key={todo._id} className={`sticky-note ${todo.completed ? 'completed' : ''}`} style={{ backgroundColor: todo.color || '#ffffff' }}>
                            <div className='note-actions'>
                                <input
                                    type='checkbox'
                                    className='complete-checkbox'
                                    checked={todo.completed}
                                    onChange={() => toggleComplete(todo._id, todo.completed)}
                                    disabled={todo.completed}
                                />
                                <button 
                                    className='delete-button' 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        deleteTodo(todo._id);
                                    }}
                                >
                                    Delete
                                </button>
                            </div>
                            <h3 
                              className='note-title'
                              style={{ color: getContrastColor(todo.color || '#ffffff') }}
                            >
                              {todo.title}
                            </h3>
                        </div>
                    ))}
                    <div className='plusDiv' onClick={handleShow}>
                        <i  className='plusIcon fas fa-plus' aria-hidden="true"></i>
                    </div>
                     {/* modal code here */}
                     <Modal show={show} onHide={handleClose} centered size='lg' className='modal-responsive'>
        <Modal.Header closeButton className='border-0 pb-0'>
          <Modal.Title className='h5'>Add new to do item</Modal.Title>
        </Modal.Header>
        <Modal.Body className='px-4 pt-0'>
                <div className='form-group'>
                  <div className='input-group'>
                    <input 
                      placeholder='Add a new task' 
                      className='form-control form-control-lg' 
                      onChange={(e) => setTitle(e.target.value)} 
                      value={title} 
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          addTodo(e);
                        }
                      }}
                    />
                    <input
                      type='color'
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      title='Choose a color for your note'
                      className='ms-2'
                    />
                  </div>
                  <div className='mt-2 d-flex align-items-center'>
                    <span className='me-2'>Preview:</span>
                    <div 
                      style={{
                        backgroundColor: color,
                        color: getContrastColor(color),
                        padding: '5px 10px',
                        borderRadius: '4px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        minWidth: '100px',
                        justifyContent: 'center',
                        border: '1px solid #ddd'
                      }}
                    >
                      {title || 'Sample Text'}
                    </div>
                  </div>
                </div>    
        </Modal.Body>
        <Modal.Footer className='border-0 pt-0'>
        <div className='w-100 d-flex gap-2'>
              <Button variant="danger" onClick={handleClose}>
            Close
          </Button>
          <Button variant="secondary" onClick={addTodo}>
            Add
          </Button>
        </div>
        </Modal.Footer>
      </Modal>
                </div>
            </div>
        </div>
    );
};

export default User;