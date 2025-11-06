// Import modules
const fs = require('fs').promises;
const path = require('path');

// Definisikan path ke tasks.json
const tasksPath = path.join(__dirname, 'tasks.json');

// Fungsi helper untuk membaca tasks
async function readTasks() {
    try {
        const data = await fs.readFile(tasksPath, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        // Jika file belum ada, return array kosong
        if (error.code === 'ENOENT') {
        return [];
        }
        // JSON parsing error
        if (error instanceof SyntaxError) {
        console.error('Error: File tasks.json corrupt atau format salah');
        throw new Error('Invalid JSON format in tasks.json');
        }
        throw error;
    }
}

// Fungsi helper untuk menulis tasks
async function writeTasks(tasks) {
    try {
        await fs.writeFile(tasksPath, JSON.stringify(tasks, null, 2), 'utf-8');
    } catch (error) {
        console.error('Error menulis ke file:', error.message);
        throw error;
    }
}

// Fungsi untuk setiap command
async function addTask(description) {
    if (!description || description.trim() === '') {
        console.log('[-] Deskripsi tugas tidak boleh kosong');
        return;
    }

    const tasks = await readTasks();
    
    // Buat ID baru (ambil ID terakhir + 1, atau 1 jika array kosong)
    const newId = tasks.length > 0 ? tasks[tasks.length - 1].id + 1 : 1;
    
    const newTask = {
        id: newId,
        description: description,
        completed: false
    };
    
    tasks.push(newTask);
    await writeTasks(tasks);
    
    console.log(`[+] Tugas ditambahkan: "${description}" (ID: ${newId})`);
}

async function listTasks() {
    const tasks = await readTasks();
    
    console.log('--- DAFTAR TUGAS ---');
    
    if (tasks.length === 0) {
        console.log('Tidak ada tugas.');
        return;
    }
    
    tasks.forEach(task => {
        const status = task.completed ? '✓' : '○';
        const label = task.completed ? '(Selesai)' : '';
        console.log(`[${task.id}] ${status} ${task.description} ${label}`);
    });
}

async function doneTask(id) {
    const taskId = parseInt(id);
    
    if (isNaN(taskId)) {
        console.log('[-] ID harus berupa angka');
        return;
    }

    const tasks = await readTasks();
    const task = tasks.find(t => t.id === taskId);
    
    if (!task) {
        console.log(`[-] Tugas dengan ID ${taskId} tidak ditemukan.`);
        return;
    }
    
    task.completed = true;
    await writeTasks(tasks);
    
    console.log(`[✓] Tugas ditandai selesai: "${task.description}"`);
}

async function removeTask(id) {
    const tasks = await readTasks();
    const taskId = parseInt(id);

    const index = tasks.findIndex(t => t.id === taskId);

    if (index === -1) {
        console.log(`[-] Tugas dengan ID ${taskId} tidak ditemukan.`);
        return;
    }

    const removedTask = tasks.splice(index, 1)[0];
    await writeTasks(tasks);

    console.log(`[-] Tugas dengan ID ${taskId} telah dihapus.`);
}

// Main function untuk routing command
async function main() {
  const command = process.argv[2];
  const parameter = process.argv[3];

  if (!command) {
    console.log('Usage: node index.js <command> [parameter]');
    console.log('Commands: add, list, done, remove');
    return;
  }
  
  switch (command) {
    case 'add':
      if (!parameter) {
        console.log('Error: Deskripsi tugas diperlukan');
        return;
      }
      await addTask(parameter);
      break;
      
    case 'list':
      await listTasks();
      break;
      
    case 'done':
      if (!parameter) {
        console.log('Error: ID tugas diperlukan');
        return;
      }
      await doneTask(parameter);
      break;
      
    case 'remove':
      if (!parameter) {
        console.log('Error: ID tugas diperlukan');
        return;
      }
      await removeTask(parameter);
      break;
      
    default:
      console.log(`Command '${command}' tidak dikenali`);
  }
}

// Jalankan main dan handle error
main().catch(error => {
  console.error('Error:', error.message);
  process.exit(1);
});