document.addEventListener('DOMContentLoaded', () => {
  Lib.bindEnterKeys();

  let currentUser = null; // { role: 'teacher' | 'student', name, email, course }
  let currentRoomId = null;
  let selectedCatalogCourseId = null;

  // --- 1. ВЫБОР РОЛИ (КОРОБКИ) ---
  document.getElementById('box-student').addEventListener('click', () => {
    Lib.showStep('student-ask');
  });

  document.getElementById('box-teacher').addEventListener('click', () => {
    Lib.showStep('teacher-ask');
  });

  // Возврат на главную со всех экранов
  ['back-teacher-ask', 'back-teacher-login', 'back-teacher-class',
   'back-student-ask', 'back-student-info', 'back-student-choice',
   'back-student-courses', 'back-student-id'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', () => Lib.showStep('step-role'));
  });

  // --- 2. ВЕТКА УЧИТЕЛЯ ---
  document.getElementById('teacher-yes').addEventListener('click', () => {
    Lib.showStep('teacher-login');
  });

  document.getElementById('teacher-no').addEventListener('click', () => {
    alert("Bosh sahifaga qaytilmoqda.");
    Lib.showStep('step-role');
  });

  document.getElementById('btn-teacher-login').addEventListener('click', () => {
    const email = document.getElementById('t-email').value.trim();
    const name = document.getElementById('t-name').value.trim();
    if (!email || !name) return alert("Iltimos, barcha maydonlarni to'ldiring!");

    currentUser = { role: 'teacher', email, name };
    renderTeacherClasses();
    Lib.showStep('teacher-create-class');
  });

  document.getElementById('btn-create-class').addEventListener('click', () => {
    const name = document.getElementById('class-name').value;
    const who = document.getElementById('class-who').value;
    const limit = document.getElementById('class-limit').value;
    const id = document.getElementById('class-id').value;

    if (!name || !id) return alert("Sinf nomi va ID sini kiritish shart!");

    const res = Backend.createClass({
      name, who, limit, id,
      teacherName: currentUser.name
    });

    if (!res.ok) return alert(res.error);

    document.getElementById('class-name').value = '';
    document.getElementById('class-who').value = '';
    document.getElementById('class-limit').value = '';
    document.getElementById('class-id').value = '';

    renderTeacherClasses();
  });

  function renderTeacherClasses() {
    const list = document.getElementById('teacher-class-list');
    list.innerHTML = '';
    const classes = Backend.getAllClasses();

    classes.forEach(cls => {
      const li = document.createElement('li');
      li.innerHTML = `
        <span><strong>${cls.name}</strong> (ID: ${cls.id}) — ${cls.students.length}/${cls.limit} o'quvchi</span>
        <button type="button" class="yes-btn" style="padding: 6px 12px; font-size: 14px;">Kirish</button>
      `;
      li.querySelector('button').addEventListener('click', () => openRoom(cls.id));
      list.appendChild(li);
    });
  }

  // --- 3. ВЕТКА СТУДЕНТА ---
  document.getElementById('student-yes').addEventListener('click', () => {
    Lib.showStep('student-info');
  });

  document.getElementById('student-no').addEventListener('click', () => {
    Lib.showStep('step-role');
  });

  document.getElementById('btn-student-info').addEventListener('click', () => {
    const email = document.getElementById('s-email').value.trim();
    const name = document.getElementById('s-name').value.trim();
    const course = document.getElementById('s-course').value.trim();

    if (!email || !name) return alert("Email va ismingizni kiriting!");

    currentUser = { role: 'student', email, name, course };
    Lib.showStep('student-choice');
  });

  document.getElementById('btn-public-courses').addEventListener('click', () => {
    renderCatalog();
    renderMyEnrollments();
    Lib.showStep('student-public-courses');
  });

  document.getElementById('btn-id-input').addEventListener('click', () => {
    Lib.showStep('student-id-enter');
  });

  // Поиск и фильтрация каталога
  document.getElementById('course-search').addEventListener('input', renderCatalog);
  document.getElementById('course-level-filter').addEventListener('change', renderCatalog);

  function renderCatalog() {
    const query = document.getElementById('course-search').value.toLowerCase();
    const level = document.getElementById('course-level-filter').value;
    const container = document.getElementById('catalog-list');
    container.innerHTML = '';

    const classes = Backend.getAllClasses().filter(cls => {
      const matchQuery = cls.name.toLowerCase().includes(query) || cls.teacher.toLowerCase().includes(query);
      const matchLevel = level === 'all' || cls.level === level;
      return matchQuery && matchLevel;
    });

    classes.forEach(cls => {
      const card = document.createElement('div');
      card.className = 'course-card';
      card.innerHTML = `
        <h4>${cls.name}</h4>
        <p style="font-size: 13px; color: #64748b;">O'qituvchi: ${cls.teacher}</p>
        <p style="font-size: 13px; margin-top: 5px;">Daraja: ${cls.level}</p>
      `;
      card.addEventListener('click', () => {
        selectedCatalogCourseId = cls.id;
        document.getElementById('detail-title').textContent = cls.name;
        document.getElementById('detail-meta').textContent = `O'qituvchi: ${cls.teacher} | Joylar: ${cls.students.length}/${cls.limit}`;
        document.getElementById('detail-desc').textContent = cls.desc;
        document.getElementById('course-detail-box').classList.remove('hidden');
      });
      container.appendChild(card);
    });
  }

  document.getElementById('btn-enroll-selected').addEventListener('click', () => {
    if (!selectedCatalogCourseId) return;
    const res = Backend.enrollStudent(selectedCatalogCourseId, currentUser);
    if (!res.ok) return alert(res.error);

    alert("Kursga muvaffaqiyatli yozildingiz!");
    renderMyEnrollments();
    openRoom(selectedCatalogCourseId);
  });

  function renderMyEnrollments() {
    const list = document.getElementById('my-enrollments-list');
    list.innerHTML = '';
    const myCourses = Backend.getAllClasses().filter(cls =>
      cls.students.some(s => s.email === currentUser.email)
    );

    if (myCourses.length === 0) {
      list.innerHTML = '<li style="color: #64748b;">Hozircha yozilgan kurslar yo\'q</li>';
      return;
    }

    myCourses.forEach(cls => {
      const li = document.createElement('li');
      li.innerHTML = `
        <span>${cls.name}</span>
        <button type="button" class="yes-btn" style="padding: 5px 10px; font-size: 13px;">Xonaga kirish</button>
      `;
      li.querySelector('button').addEventListener('click', () => openRoom(cls.id));
      list.appendChild(li);
    });
  }

  // Вход по ID класса
  document.getElementById('btn-join-id').addEventListener('click', () => {
    const inputId = document.getElementById('enter-class-id').value;
    const cls = Backend.getClassById(inputId);
    if (!cls) return alert("Bunday ID li sinf topilmadi!");

    const res = Backend.enrollStudent(cls.id, currentUser);
    if (!res.ok) return alert(res.error);

    openRoom(cls.id);
  });

  // --- 4. КОМНАТА КЛАССА (МАТЕРИАЛЫ И ФАЙЛЫ) ---
  function openRoom(classId) {
    const cls = Backend.getClassById(classId);
    if (!cls) return;

    currentRoomId = cls.id;
    document.getElementById('room-title').textContent = cls.name;
    document.getElementById('room-meta').textContent = `Sinf ID: ${cls.id} | O'qituvchi: ${cls.teacher}`;

    // Панель загрузки видна только учителю
    const uploadPanel = document.getElementById('teacher-upload-panel');
    if (currentUser && currentUser.role === 'teacher') {
      uploadPanel.classList.remove('hidden');
    } else {
      uploadPanel.classList.add('hidden');
    }

    renderRoomFeed(cls);
    Lib.showStep('classroom-room');
  }

  document.getElementById('btn-send-post').addEventListener('click', async () => {
    const title = document.getElementById('post-title').value.trim();
    const text = document.getElementById('post-text').value.trim();
    const imgFile = document.getElementById('post-image').files[0];
    const docFile = document.getElementById('post-file').files[0];

    if (!title && !text && !imgFile && !docFile) {
      return alert("Kamida sarlavha, matn yoki fayl kiriting!");
    }

    const imageData = await Lib.readFileAsDataURL(imgFile);
    const fileData = await Lib.readFileAsDataURL(docFile);

    Backend.addPost(currentRoomId, {
      title: title || 'Yangi material',
      text,
      image: imageData,
      fileName: docFile ? docFile.name : null,
      fileData
    });

    // Очистка полей
    document.getElementById('post-title').value = '';
    document.getElementById('post-text').value = '';
    document.getElementById('post-image').value = '';
    document.getElementById('post-file').value = '';

    renderRoomFeed(Backend.getClassById(currentRoomId));
  });

  function renderRoomFeed(cls) {
    const feed = document.getElementById('room-feed-list');
    feed.innerHTML = '';

    if (cls.posts.length === 0) {
      feed.innerHTML = '<p style="color: #64748b;">Hozircha materiallar joylanmagan.</p>';
      return;
    }

    cls.posts.forEach(post => {
      const item = document.createElement('div');
      item.className = 'post-item';
      item.innerHTML = `
        <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
          <strong>${post.title}</strong>
          <small style="color:#64748b;">${post.date}</small>
        </div>
        <p>${post.text}</p>
        ${post.image ? `<img src="${post.image}" alt="Material rasmi">` : ''}
        ${post.fileName ? `<br><a href="${post.fileData}" download="${post.fileName}" class="file-badge">📎 ${post.fileName}</a>` : ''}
      `;
      feed.appendChild(item);
    });
  }

  document.getElementById('back-from-room').addEventListener('click', () => {
    if (currentUser && currentUser.role === 'teacher') {
      renderTeacherClasses();
      Lib.showStep('teacher-create-class');
    } else {
      Lib.showStep('student-choice');
    }
  });
});