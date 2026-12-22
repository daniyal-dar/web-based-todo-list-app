// ==========================================
// 1. SELECTING HTML ELEMENTS
// ==========================================

// Input field and primary buttons
const taskInput = document.querySelector(".inputTask");
const addTaskButton = document.querySelector(".addTaskBtn");
const cardContainer = document.querySelector(".cardContainer");

// Column task lists (<ul> elements)
const currentTaskList = document.querySelector(".currentCard .taskList");
const pendingTaskList = document.querySelector(".pendingCard .taskList");
const completedTaskList = document.querySelector(".completeCard .taskList");

// Delete Confirmation Modal elements
const modalOverlay = document.getElementById("modalOverlay");
const cancelDeleteButton = document.querySelector(".cancelBtn");
const confirmDeleteButton = document.querySelector(".delBtn");

// Variables to keep track of items being dragged or deleted
let taskToDelete = null;
let draggedTask = null;


// ==========================================
// 2. HELPER FUNCTIONS
// ==========================================

/**
 * Creates a new HTML <li> element for a task.
 * @param {string} text - The text inside the task
 * @returns {HTMLLIElement} The created task item element
 */
function createTaskElement(text) {
  const li = document.createElement("li");
  li.classList.add("taskItem");
  li.draggable = true; // Allows the item to be dragged
  
  li.innerHTML = `
    <span class="taskText">${text}</span>
    <button class="deleteTaskBtn">&times;</button>
  `;

  return li;
}


// ==========================================
// 3. LOCAL STORAGE FUNCTIONS
// ==========================================

/**
 * Saves all tasks from all 3 columns into LocalStorage.
 */
function saveTasksToLocalStorage() {
  // Create an object structure to represent our 3 columns
  const tasksData = {
    current: [],
    pending: [],
    complete: []
  };

  // Collect text content from each column
  document.querySelectorAll(".currentCard .taskText").forEach((span) => {
    tasksData.current.push(span.textContent);
  });

  document.querySelectorAll(".pendingCard .taskText").forEach((span) => {
    tasksData.pending.push(span.textContent);
  });

  document.querySelectorAll(".completeCard .taskText").forEach((span) => {
    tasksData.complete.push(span.textContent);
  });

  // Convert the JavaScript object into a string and save it
  localStorage.setItem("todoAppTasks", JSON.stringify(tasksData));
}

/**
 * Loads saved tasks from LocalStorage and adds them back to the page.
 */
function loadTasksFromLocalStorage() {
  const savedData = localStorage.getItem("todoAppTasks");

  // If no saved tasks exist, stop here
  if (!savedData) return;

  // Convert the saved string back into a JavaScript object
  const tasksData = JSON.parse(savedData);

  // Restore tasks to Current column
  if (tasksData.current) {
    tasksData.current.forEach((text) => {
      currentTaskList.appendChild(createTaskElement(text));
    });
  }

  // Restore tasks to Pending column
  if (tasksData.pending) {
    tasksData.pending.forEach((text) => {
      pendingTaskList.appendChild(createTaskElement(text));
    });
  }

  // Restore tasks to Completed column
  if (tasksData.complete) {
    tasksData.complete.forEach((text) => {
      completedTaskList.appendChild(createTaskElement(text));
    });
  }
}


// ==========================================
// 4. ADD TASK LOGIC
// ==========================================

/**
 * Handles adding a new task into the "Current Task" column.
 */
function handleAddTask() {
  const textValue = taskInput.value.trim();

  // Prevent adding blank tasks
  if (textValue === "") {
    alert("Please enter a task!");
    return;
  }

  // Create the element and attach it to the "Current" list
  const newTaskElement = createTaskElement(textValue);
  currentTaskList.appendChild(newTaskElement);

  // Clear the input box
  taskInput.value = "";

  // Save the updated list to LocalStorage
  saveTasksToLocalStorage();
}

// Add task on "Add Task" button click
addTaskButton.addEventListener("click", handleAddTask);

// Add task on pressing the "Enter" key in the input box
taskInput.addEventListener("keypress", (event) => {
  if (event.key === "Enter") {
    handleAddTask();
  }
});


// ==========================================
// 5. DELETE MODAL LOGIC
// ==========================================

// Listen for clicks inside the card container (Event Delegation)
cardContainer.addEventListener("click", (event) => {
  // If the user clicked a delete button (&times;)
  if (event.target.classList.contains("deleteTaskBtn")) {
    // Store reference to the parent <li> element of the clicked button
    taskToDelete = event.target.closest("li");
    openDeleteModal();
  }
});

function openDeleteModal() {
  modalOverlay.classList.add("active");
}

function closeDeleteModal() {
  modalOverlay.classList.remove("active");
  taskToDelete = null; // Reset reference
}

// Close modal when "Cancel" button is clicked
cancelDeleteButton.addEventListener("click", closeDeleteModal);

// Close modal when clicking on the dark background backdrop
modalOverlay.addEventListener("click", (event) => {
  if (event.target === modalOverlay) {
    closeDeleteModal();
  }
});

// Delete task when "Delete" button inside modal is confirmed
confirmDeleteButton.addEventListener("click", () => {
  if (taskToDelete) {
    taskToDelete.remove(); // Remove task from the web page
    saveTasksToLocalStorage(); // Update LocalStorage
  }
  closeDeleteModal();
});


// ==========================================
// 6. DRAG AND DROP LOGIC
// ==========================================

// Track when dragging starts across the app
cardContainer.addEventListener("dragstart", (event) => {
  if (event.target.classList.contains("taskItem")) {
    draggedTask = event.target;
    // Add visual 'dragging' class after a brief delay
    setTimeout(() => event.target.classList.add("dragging"), 0);
  }
});

// Track when dragging stops
cardContainer.addEventListener("dragend", (event) => {
  if (event.target.classList.contains("taskItem")) {
    event.target.classList.remove("dragging");
    draggedTask = null;
  }
});

// Setup target drop zones (the 3 <ul> list elements)
const allTaskLists = document.querySelectorAll(".taskList");

allTaskLists.forEach((taskList) => {
  // Required event to allow items to be dropped here
  taskList.addEventListener("dragover", (event) => {
    event.preventDefault();
  });

  // Handle dropping a dragged item into a list
  taskList.addEventListener("drop", (event) => {
    event.preventDefault();

    if (draggedTask) {
      taskList.appendChild(draggedTask); // Move task to new list
      saveTasksToLocalStorage(); // Save new column positions to LocalStorage
    }
  });
});


// ==========================================
// 7. APP INITIALIZATION
// ==========================================

// Automatically load any saved tasks when the application opens/reloads
loadTasksFromLocalStorage();