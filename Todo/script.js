
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";


import { createClient } from "https://esm.sh/@supabase/supabase-js@2";


const firebaseConfig = {
  apiKey: "AIzaSyAlsnp-Lx9P-A9OFOf2vm137QsGooGP2VU",
  authDomain: "fir-todo-demo-aac04.firebaseapp.com",
  projectId: "fir-todo-demo-aac04",
  storageBucket: "fir-todo-demo-aac04.firebasestorage.app",
  messagingSenderId: "198472069749",
  appId: "1:198472069749:web:105c8d46cf4a0bb2febe3c",
  measurementId: "G-2LNHQD2P12"

};


const supabaseUrl = "https://pdzhxuxstjxyaptpjtfa.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBkemh4dXhzdGp4eWFwdHBqdGZhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI2ODA4ODcsImV4cCI6MjA3ODI1Njg4N30.Cbwm8q093BOR3GTJyfwHbnl6H8cpAU_VBiiUXVNq8vg";


const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);
const supabase = createClient(supabaseUrl, supabaseKey);

let currentBackend = "firebase"; 


const taskInput = document.getElementById("task-input");
const addBtn = document.getElementById("add-btn");
const taskList = document.getElementById("task-list");
const toggleBtn = document.getElementById("toggle-btn");
const currentBackendText = document.getElementById("current-backend");


addBtn.addEventListener("click", addTask);
toggleBtn.addEventListener("click", toggleBackend);

async function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;

  if (currentBackend === "firebase") {
    await addDoc(collection(db, "tasks"), { text });
  } else {
    await supabase.from("tasks").insert([{ text }]);
  }

  taskInput.value = "";
  renderTasks();
}

async function deleteTask(id) {
  if (currentBackend === "firebase") {
    await deleteDoc(doc(db, "tasks", id));
  } else {
    await supabase.from("tasks").delete().eq("id", id);
  }
  renderTasks();
}

async function renderTasks() {
  taskList.innerHTML = "";
  let tasks = [];

  if (currentBackend === "firebase") {
    const querySnapshot = await getDocs(collection(db, "tasks"));
    querySnapshot.forEach((docSnap) => {
      tasks.push({ id: docSnap.id, text: docSnap.data().text });
    });
  } else {
    const { data } = await supabase.from("tasks").select("*");
    tasks = data || [];
  }

  tasks.forEach((task) => {
    const li = document.createElement("li");
    li.textContent = task.text;

    const delBtn = document.createElement("button");
    delBtn.textContent = "✕";
    delBtn.classList.add("delete-btn");
    delBtn.onclick = () => deleteTask(task.id);

    li.appendChild(delBtn);
    taskList.appendChild(li);
  });
}

function toggleBackend() {
  currentBackend = currentBackend === "firebase" ? "supabase" : "firebase";
  toggleBtn.textContent =
    currentBackend === "firebase" ? "Switch to Supabase 🪣" : "Switch to Firebase 🔥";
  currentBackendText.innerHTML =
    `Currently using: <strong>${currentBackend === "firebase" ? "Firebase 🔥" : "Supabase 🪣"}</strong>`;
  renderTasks();
}


renderTasks();
