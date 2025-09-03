import { StyleSheet, Text, View, SafeAreaView, ScrollView, TouchableOpacity, Alert, TextInput, RefreshControl } from 'react-native'
import { useState, useEffect } from 'react'
import { taskService } from '../api/taskService'
import { authService } from '../api/authService'

const HomeScreen = ({ navigation }) => {
  const [tasks, setTasks] = useState([])
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [user, setUser] = useState(null)
  const [editingTaskId, setEditingTaskId] = useState(null)
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => {
    loadUserAndTasks()
  }, [])

  const loadUserAndTasks = async () => {
    try {
      const storedUser = await authService.getStoredUser()
      setUser(storedUser)
      await loadTasks()
    } catch (error) {
      console.error('Error loading user and tasks:', error)
      // If token is invalid, redirect to login
      navigation.replace('Login')
    }
  }

  const loadTasks = async () => {
    try {
      setLoading(true)
      const tasksData = await taskService.getTasks({ sortBy: 'createdAt', order: 'desc' })
      setTasks(tasksData)
    } catch (error) {
      Alert.alert('Error', 'Failed to load tasks: ' + error.message)
      console.error('Error loading tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  const onRefresh = async () => {
    setRefreshing(true)
    await loadTasks()
    setRefreshing(false)
  }

  const addOrUpdateTask = async () => {
    if (!newTaskTitle.trim()) {
      Alert.alert('Error', 'Please enter a task title')
      return
    }

    try {
      setLoading(true)
      
      if (isEditing && editingTaskId) {
        // Update existing task
        const updatedTask = await taskService.updateTask(editingTaskId, {
          title: newTaskTitle.trim()
        })
        
        setTasks(prevTasks => 
          prevTasks.map(task => 
            task._id === editingTaskId ? updatedTask : task
          )
        )
        
        // Reset editing state
        setIsEditing(false)
        setEditingTaskId(null)
        setNewTaskTitle('')
        Alert.alert('Success', 'Task updated successfully!')
      } else {
        // Create new task
        const newTask = await taskService.createTask({
          title: newTaskTitle.trim(),
          status: 'Pending'
        })
        
        setTasks(prevTasks => [newTask, ...prevTasks])
        setNewTaskTitle('')
        Alert.alert('Success', 'Task added successfully!')
      }
    } catch (error) {
      Alert.alert('Error', `Failed to ${isEditing ? 'update' : 'add'} task: ` + error.message)
    } finally {
      setLoading(false)
    }
  }

  const toggleTaskStatus = async (taskId) => {
    try {
      const updatedTask = await taskService.toggleTaskStatus(taskId)
      setTasks(prevTasks => 
        prevTasks.map(task => 
          task._id === taskId ? updatedTask : task
        )
      )
    } catch (error) {
      Alert.alert('Error', 'Failed to update task: ' + error.message)
    }
  }

  const handleEditTask = (task) => {
    setNewTaskTitle(task.title)
    setEditingTaskId(task._id)
    setIsEditing(true)
  }

  const cancelEdit = () => {
    setNewTaskTitle('')
    setEditingTaskId(null)
    setIsEditing(false)
  }

  const handleDeleteTask = async (task) => {
    Alert.alert(
      'Delete Task',
      `Are you sure you want to delete "${task.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await taskService.deleteTask(task._id)
              setTasks(prevTasks => prevTasks.filter(t => t._id !== task._id))
              Alert.alert('Success', 'Task deleted successfully!')
            } catch (error) {
              Alert.alert('Error', 'Failed to delete task: ' + error.message)
            }
          }
        },
      ]
    );
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            await authService.logout()
            navigation.replace('Login')
          }
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView 
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header with user info and logout */}
        <View style={styles.headerContainer}>
          <View>
            <Text style={styles.welcomeText}>Welcome back!</Text>
            <Text style={styles.usernameText}>{user?.email}</Text>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutButtonText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{tasks.length}</Text>
            <Text style={styles.statLabel}>Total Tasks</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{tasks.filter(task => task.status === 'Completed').length}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{tasks.filter(task => task.status === 'Pending').length}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </View>

        {/* Add/Edit Task Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {isEditing ? 'Edit Task' : 'Add New Task'}
          </Text>
          <View style={styles.addTaskContainer}>
            <TextInput
              style={[styles.taskInput, isEditing && styles.editingInput]}
              placeholder={isEditing ? "Edit task title..." : "Enter task title..."}
              placeholderTextColor="#a0a0a0"
              value={newTaskTitle}
              onChangeText={setNewTaskTitle}
              onSubmitEditing={addOrUpdateTask}
              returnKeyType="done"
            />
            <View style={styles.buttonContainer}>
              {isEditing && (
                <TouchableOpacity 
                  style={styles.cancelButton}
                  onPress={cancelEdit}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity 
                style={[styles.addButton, isEditing && styles.updateButton]}
                onPress={addOrUpdateTask}
              >
                <Text style={styles.addButtonText}>
                  {isEditing ? 'Update' : 'Add'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Today's Tasks Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pending Tasks</Text>
          
          {loading && <Text style={styles.loadingText}>Loading tasks...</Text>}
          
          {tasks.filter(task => task.status === 'Pending').map((task) => (
            <View key={task._id} style={styles.taskCard}>
              <View style={styles.taskHeader}>
                <View style={styles.taskLeftContent}>
                  <TouchableOpacity 
                    style={[
                      styles.checkbox,
                      task.status === 'Completed' && styles.checkboxCompleted
                    ]}
                    onPress={() => toggleTaskStatus(task._id)}
                  >
                    {task.status === 'Completed' && (
                      <Text style={styles.checkmark}>✓</Text>
                    )}
                  </TouchableOpacity>
                  <View style={styles.taskInfo}>
                    <Text style={[
                      styles.taskTitle,
                      task.status === 'Completed' && styles.taskTitleCompleted
                    ]}>
                      {task.title}
                    </Text>
                    {task.description && (
                      <Text style={styles.taskDescription}>{task.description}</Text>
                    )}
                    <Text style={styles.taskDate}>
                      {new Date(task.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
                <View style={styles.taskActions}>
                  <TouchableOpacity 
                    style={styles.editButton}
                    onPress={() => handleEditTask(task)}
                  >
                    <Text style={styles.editButtonText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.deleteButton}
                    onPress={() => handleDeleteTask(task)}
                  >
                    <Text style={styles.deleteButtonText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
          
          {tasks.filter(task => task.status === 'Pending').length === 0 && !loading && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No pending tasks</Text>
            </View>
          )}
        </View>

        {/* Completed Tasks Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Completed Tasks</Text>
          
          {tasks.filter(task => task.status === 'Completed').map((task) => (
            <View key={task._id} style={styles.taskCard}>
              <View style={styles.taskHeader}>
                <View style={styles.taskLeftContent}>
                  <TouchableOpacity 
                    style={[
                      styles.checkbox,
                      task.status === 'Completed' && styles.checkboxCompleted
                    ]}
                    onPress={() => toggleTaskStatus(task._id)}
                  >
                    {task.status === 'Completed' && (
                      <Text style={styles.checkmark}>✓</Text>
                    )}
                  </TouchableOpacity>
                  <View style={styles.taskInfo}>
                    <Text style={[
                      styles.taskTitle,
                      task.status === 'Completed' && styles.taskTitleCompleted
                    ]}>
                      {task.title}
                    </Text>
                    {task.description && (
                      <Text style={styles.taskDescription}>{task.description}</Text>
                    )}
                    <Text style={styles.taskDate}>
                      {new Date(task.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
                <View style={styles.taskActions}>
                  <TouchableOpacity 
                    style={styles.deleteButton}
                    onPress={() => handleDeleteTask(task)}
                  >
                    <Text style={styles.deleteButtonText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
          
          {tasks.filter(task => task.status === 'Completed').length === 0 && !loading && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No completed tasks</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default HomeScreen

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f7f8fc',
    paddingTop: 20,
  },
  scrollView: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingTop: 40,
    marginBottom: 32,
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4c51bf',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#718096',
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 16,
  },
  taskCard: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  taskLeftContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  checkboxCompleted: {
    backgroundColor: '#4c51bf',
    borderColor: '#4c51bf',
  },
  checkboxIcon: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: 'bold',
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2d3748',
    flex: 1,
    marginRight: 12,
  },
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
    color: '#718096',
  },
  taskActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  editButton: {
    backgroundColor: '#e2e8f0',
    borderRadius: 8,
    padding: 8,
    minWidth: 32,
    alignItems: 'center',
  },
  editButtonText: {
    fontSize: 14,
  },
  deleteButton: {
    backgroundColor: '#fed7d7',
    borderRadius: 8,
    padding: 8,
    minWidth: 32,
    alignItems: 'center',
  },
  deleteButtonText: {
    fontSize: 14,
  },
  taskTime: {
    fontSize: 14,
    color: '#718096',
  },
  statusBadgePending: {
    backgroundColor: '#feebc8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusBadgeCompleted: {
    backgroundColor: '#c6f6d5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2d3748',
  },
  addTaskContainer: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  taskInput: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#2d3748',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  addButton: {
    backgroundColor: '#4c51bf',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
    shadowColor: '#4c51bf',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyState: {
    backgroundColor: '#f8f9fa',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderStyle: 'dashed',
  },
  emptyStateText: {
    fontSize: 14,
    color: '#718096',
    fontStyle: 'italic',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  welcomeText: {
    fontSize: 16,
    color: '#718096',
  },
  usernameText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2d3748',
  },
  logoutButton: {
    backgroundColor: '#e53e3e',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  logoutButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  loadingText: {
    textAlign: 'center',
    color: '#718096',
    fontStyle: 'italic',
    paddingVertical: 20,
  },
  taskInfo: {
    flex: 1,
    marginLeft: 12,
  },
  taskDescription: {
    fontSize: 12,
    color: '#718096',
    marginTop: 2,
  },
  taskDate: {
    fontSize: 11,
    color: '#a0aec0',
    marginTop: 4,
  },
  checkmark: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#4c51bf',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4c51bf',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  fabText: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  editingInput: {
    borderColor: '#4c51bf',
    borderWidth: 2,
    backgroundColor: '#f7fafc',
  },
  cancelButton: {
    backgroundColor: '#e53e3e',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginRight: 8,
  },
  cancelButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 14,
  },
  updateButton: {
    backgroundColor: '#38a169',
  },
})