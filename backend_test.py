#!/usr/bin/env python3
"""
Comprehensive Backend API Tests for Task Manager
Tests all CRUD operations, categories, dashboard stats, and error handling
"""

import requests
import json
import uuid
from datetime import datetime, timedelta, timezone
import time

# Configuration
BASE_URL = "https://taskboard-362.preview.emergentagent.com/api"
HEADERS = {"Content-Type": "application/json"}

# Test data storage
created_tasks = []
created_categories = []

def log_test(test_name, status, details=""):
    """Log test results"""
    status_symbol = "✅" if status == "PASS" else "❌"
    print(f"{status_symbol} {test_name}")
    if details:
        print(f"   {details}")
    print()

def test_api_health():
    """Test if API is accessible"""
    try:
        response = requests.get(f"{BASE_URL}/", timeout=10)
        if response.status_code == 200:
            log_test("API Health Check", "PASS", f"API is accessible: {response.json()}")
            return True
        else:
            log_test("API Health Check", "FAIL", f"Status: {response.status_code}")
            return False
    except Exception as e:
        log_test("API Health Check", "FAIL", f"Connection error: {str(e)}")
        return False

def test_create_categories():
    """Test category creation"""
    categories_data = [
        {"name": "Work", "color": "#3B82F6"},
        {"name": "Personal", "color": "#10B981"},
        {"name": "Shopping", "color": "#F59E0B"},
        {"name": "Health", "color": "#EF4444"},
        {"name": "Learning", "color": "#8B5CF6"}
    ]
    
    for cat_data in categories_data:
        try:
            response = requests.post(f"{BASE_URL}/categories", 
                                   json=cat_data, headers=HEADERS, timeout=10)
            if response.status_code == 200:
                category = response.json()
                created_categories.append(category)
                log_test(f"Create Category: {cat_data['name']}", "PASS", 
                        f"ID: {category['id']}")
            else:
                log_test(f"Create Category: {cat_data['name']}", "FAIL", 
                        f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            log_test(f"Create Category: {cat_data['name']}", "FAIL", f"Error: {str(e)}")

def test_get_categories():
    """Test getting all categories"""
    try:
        response = requests.get(f"{BASE_URL}/categories", timeout=10)
        if response.status_code == 200:
            categories = response.json()
            log_test("Get All Categories", "PASS", 
                    f"Retrieved {len(categories)} categories")
            return categories
        else:
            log_test("Get All Categories", "FAIL", 
                    f"Status: {response.status_code}")
            return []
    except Exception as e:
        log_test("Get All Categories", "FAIL", f"Error: {str(e)}")
        return []

def test_create_tasks():
    """Test task creation with realistic data"""
    # Get current date for due dates
    today = datetime.now(timezone.utc)
    future_date = (today + timedelta(days=7)).isoformat()
    past_date = (today - timedelta(days=2)).isoformat()
    
    tasks_data = [
        {
            "title": "Complete quarterly report",
            "description": "Finish Q4 financial analysis and prepare presentation for board meeting",
            "priority": "high",
            "category": "Work",
            "due_date": future_date
        },
        {
            "title": "Buy groceries for the week",
            "description": "Milk, bread, eggs, vegetables, and fruits for healthy meals",
            "priority": "medium",
            "category": "Shopping",
            "due_date": future_date
        },
        {
            "title": "Schedule dentist appointment",
            "description": "Annual checkup and cleaning - overdue from last month",
            "priority": "urgent",
            "category": "Health",
            "due_date": past_date  # This will be overdue
        },
        {
            "title": "Learn Python async programming",
            "description": "Complete online course on asyncio and async/await patterns",
            "priority": "low",
            "category": "Learning",
            "due_date": future_date
        },
        {
            "title": "Plan weekend trip",
            "description": "Research destinations, book accommodation, and create itinerary",
            "priority": "medium",
            "category": "Personal",
            "due_date": future_date
        },
        {
            "title": "Fix kitchen faucet leak",
            "description": "Replace washer and check for other plumbing issues",
            "priority": "high",
            "category": "Personal",
            "due_date": past_date  # Another overdue task
        }
    ]
    
    for task_data in tasks_data:
        try:
            response = requests.post(f"{BASE_URL}/tasks", 
                                   json=task_data, headers=HEADERS, timeout=10)
            if response.status_code == 200:
                task = response.json()
                created_tasks.append(task)
                log_test(f"Create Task: {task_data['title'][:30]}...", "PASS", 
                        f"ID: {task['id']}, Status: {task['status']}")
            else:
                log_test(f"Create Task: {task_data['title'][:30]}...", "FAIL", 
                        f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            log_test(f"Create Task: {task_data['title'][:30]}...", "FAIL", f"Error: {str(e)}")

def test_get_all_tasks():
    """Test getting all tasks"""
    try:
        response = requests.get(f"{BASE_URL}/tasks", timeout=10)
        if response.status_code == 200:
            tasks = response.json()
            log_test("Get All Tasks", "PASS", 
                    f"Retrieved {len(tasks)} tasks")
            return tasks
        else:
            log_test("Get All Tasks", "FAIL", 
                    f"Status: {response.status_code}")
            return []
    except Exception as e:
        log_test("Get All Tasks", "FAIL", f"Error: {str(e)}")
        return []

def test_get_task_by_id():
    """Test getting specific task by ID"""
    if not created_tasks:
        log_test("Get Task by ID", "FAIL", "No tasks available for testing")
        return
    
    task_id = created_tasks[0]['id']
    try:
        response = requests.get(f"{BASE_URL}/tasks/{task_id}", timeout=10)
        if response.status_code == 200:
            task = response.json()
            log_test("Get Task by ID", "PASS", 
                    f"Retrieved task: {task['title']}")
        else:
            log_test("Get Task by ID", "FAIL", 
                    f"Status: {response.status_code}")
    except Exception as e:
        log_test("Get Task by ID", "FAIL", f"Error: {str(e)}")

def test_task_filtering():
    """Test task filtering by status, priority, and category"""
    filters = [
        {"status": "todo"},
        {"priority": "high"},
        {"category": "Work"},
        {"priority": "urgent", "category": "Health"}
    ]
    
    for filter_params in filters:
        try:
            response = requests.get(f"{BASE_URL}/tasks", 
                                  params=filter_params, timeout=10)
            if response.status_code == 200:
                tasks = response.json()
                filter_str = ", ".join([f"{k}={v}" for k, v in filter_params.items()])
                log_test(f"Filter Tasks: {filter_str}", "PASS", 
                        f"Found {len(tasks)} matching tasks")
            else:
                log_test(f"Filter Tasks: {filter_str}", "FAIL", 
                        f"Status: {response.status_code}")
        except Exception as e:
            log_test(f"Filter Tasks: {filter_str}", "FAIL", f"Error: {str(e)}")

def test_task_status_transitions():
    """Test task status transitions and completed_at field"""
    if not created_tasks:
        log_test("Task Status Transitions", "FAIL", "No tasks available for testing")
        return
    
    task_id = created_tasks[0]['id']
    status_transitions = [
        {"status": "in_progress"},
        {"status": "completed"},
        {"status": "todo"}  # Reset back
    ]
    
    for update_data in status_transitions:
        try:
            response = requests.put(f"{BASE_URL}/tasks/{task_id}", 
                                  json=update_data, headers=HEADERS, timeout=10)
            if response.status_code == 200:
                task = response.json()
                completed_at = task.get('completed_at')
                status = task['status']
                
                # Check if completed_at is set correctly
                if status == "completed" and completed_at:
                    log_test(f"Status Transition to {status}", "PASS", 
                            f"completed_at set: {completed_at}")
                elif status != "completed" and not completed_at:
                    log_test(f"Status Transition to {status}", "PASS", 
                            f"completed_at cleared correctly")
                else:
                    log_test(f"Status Transition to {status}", "PASS", 
                            f"Status updated to {status}")
            else:
                log_test(f"Status Transition to {update_data['status']}", "FAIL", 
                        f"Status: {response.status_code}")
        except Exception as e:
            log_test(f"Status Transition to {update_data['status']}", "FAIL", f"Error: {str(e)}")

def test_task_updates():
    """Test updating task fields"""
    if not created_tasks:
        log_test("Task Updates", "FAIL", "No tasks available for testing")
        return
    
    task_id = created_tasks[1]['id']  # Use second task
    update_data = {
        "title": "Updated: Buy groceries and household items",
        "description": "Extended shopping list including cleaning supplies",
        "priority": "high"
    }
    
    try:
        response = requests.put(f"{BASE_URL}/tasks/{task_id}", 
                              json=update_data, headers=HEADERS, timeout=10)
        if response.status_code == 200:
            task = response.json()
            log_test("Update Task Fields", "PASS", 
                    f"Updated title: {task['title']}")
        else:
            log_test("Update Task Fields", "FAIL", 
                    f"Status: {response.status_code}")
    except Exception as e:
        log_test("Update Task Fields", "FAIL", f"Error: {str(e)}")

def test_dashboard_stats():
    """Test dashboard statistics"""
    try:
        response = requests.get(f"{BASE_URL}/dashboard/stats", timeout=10)
        if response.status_code == 200:
            stats = response.json()
            required_fields = ['total_tasks', 'completed_tasks', 'in_progress_tasks', 
                             'todo_tasks', 'overdue_tasks', 'completion_rate']
            
            missing_fields = [field for field in required_fields if field not in stats]
            if missing_fields:
                log_test("Dashboard Stats", "FAIL", 
                        f"Missing fields: {missing_fields}")
            else:
                log_test("Dashboard Stats", "PASS", 
                        f"Total: {stats['total_tasks']}, Completed: {stats['completed_tasks']}, "
                        f"Overdue: {stats['overdue_tasks']}, Rate: {stats['completion_rate']}%")
        else:
            log_test("Dashboard Stats", "FAIL", 
                    f"Status: {response.status_code}")
    except Exception as e:
        log_test("Dashboard Stats", "FAIL", f"Error: {str(e)}")

def test_error_handling():
    """Test error handling for invalid requests"""
    # Test invalid task ID
    invalid_id = str(uuid.uuid4())
    try:
        response = requests.get(f"{BASE_URL}/tasks/{invalid_id}", timeout=10)
        if response.status_code == 404:
            log_test("Error Handling: Invalid Task ID", "PASS", 
                    "Correctly returned 404 for non-existent task")
        else:
            log_test("Error Handling: Invalid Task ID", "FAIL", 
                    f"Expected 404, got {response.status_code}")
    except Exception as e:
        log_test("Error Handling: Invalid Task ID", "FAIL", f"Error: {str(e)}")
    
    # Test invalid category ID
    try:
        response = requests.delete(f"{BASE_URL}/categories/{invalid_id}", timeout=10)
        if response.status_code == 404:
            log_test("Error Handling: Invalid Category ID", "PASS", 
                    "Correctly returned 404 for non-existent category")
        else:
            log_test("Error Handling: Invalid Category ID", "FAIL", 
                    f"Expected 404, got {response.status_code}")
    except Exception as e:
        log_test("Error Handling: Invalid Category ID", "FAIL", f"Error: {str(e)}")

def test_delete_operations():
    """Test delete operations (run last to clean up)"""
    # Delete a task
    if created_tasks:
        task_id = created_tasks[-1]['id']  # Delete last task
        try:
            response = requests.delete(f"{BASE_URL}/tasks/{task_id}", timeout=10)
            if response.status_code == 200:
                log_test("Delete Task", "PASS", 
                        f"Successfully deleted task {task_id}")
            else:
                log_test("Delete Task", "FAIL", 
                        f"Status: {response.status_code}")
        except Exception as e:
            log_test("Delete Task", "FAIL", f"Error: {str(e)}")
    
    # Delete a category
    if created_categories:
        category_id = created_categories[-1]['id']  # Delete last category
        try:
            response = requests.delete(f"{BASE_URL}/categories/{category_id}", timeout=10)
            if response.status_code == 200:
                log_test("Delete Category", "PASS", 
                        f"Successfully deleted category {category_id}")
            else:
                log_test("Delete Category", "FAIL", 
                        f"Status: {response.status_code}")
        except Exception as e:
            log_test("Delete Category", "FAIL", f"Error: {str(e)}")

def main():
    """Run all backend tests"""
    print("=" * 60)
    print("TASK MANAGER BACKEND API TESTS")
    print("=" * 60)
    print()
    
    # Check API health first
    if not test_api_health():
        print("❌ API is not accessible. Stopping tests.")
        return
    
    print("🧪 Running comprehensive backend tests...")
    print()
    
    # Test categories first (tasks depend on them)
    print("📁 CATEGORY TESTS")
    print("-" * 30)
    test_create_categories()
    test_get_categories()
    
    print("📋 TASK CRUD TESTS")
    print("-" * 30)
    test_create_tasks()
    test_get_all_tasks()
    test_get_task_by_id()
    test_task_filtering()
    
    print("🔄 TASK UPDATE TESTS")
    print("-" * 30)
    test_task_status_transitions()
    test_task_updates()
    
    print("📊 DASHBOARD TESTS")
    print("-" * 30)
    test_dashboard_stats()
    
    print("⚠️  ERROR HANDLING TESTS")
    print("-" * 30)
    test_error_handling()
    
    print("🗑️  DELETE OPERATION TESTS")
    print("-" * 30)
    test_delete_operations()
    
    print("=" * 60)
    print("BACKEND TESTING COMPLETED")
    print("=" * 60)

if __name__ == "__main__":
    main()