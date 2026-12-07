
document.addEventListener('DOMContentLoaded', function() {
  const boxStudent = document.getElementById('box-student');
  const boxTeacher = document.getElementById('box-teacher');
  const teacherUploadPanel = document.getElementById('teacher-upload-panel');
  const detailBox = document.getElementById('course-detail-box');

  let activeRoomKey = null;
  let activeCanUpload = false;
  let lastReturnSection = 'step-role';
  let selectedCourseId = null;

  function resetBoxes() {
    [boxStudent, boxTeacher].forEach(function(box) {
      box.classList.remove('opened');
      box.querySelector('.closed-svg').classList.remove('hidden');
      box.querySelector('.open-svg').classList.add('hidden');
      box.querySelector('.blue-text').classList.add('hidden');
    });
  }

  function showSection(sectionId) {
    document.querySelectorAll('.step').forEach(function(sec) {
      sec.classList.add('hidden');
    });

    document.getElementById(sectionId).classList.remove('hidden');
  }

  function goHome() {
    activeRoomKey = null;
    activeCanUpload = false;
    selectedCourseId = null;
    lastReturnSection = 'step-role';

    teacherUploadPanel.classList.add('hidden');
    detailBox.classList.add('hidden');

    resetBoxes();
    showSection('step-role');
  }

  EduLib.bindEnterNavigation('.form-box', function(id) {
    return document.getElementById(id);
  });

  boxStudent.addEventListener('click', function() {
    if (!boxStudent.classList.contains('opened')) {
      resetBoxes();

      boxStudent.classList.add('opened');
      boxStudent.querySelector('.closed-svg').classList.add('hidden');
      boxStudent.querySelector('.open-svg').classList.remove('hidden');
      boxStudent.querySelector('.blue-text').classList.remove('hidden');
    } else {
      showSection('student-ask');
    }
  });

  boxTeacher.addEventListener('click', function() {
    if (!boxTeacher.classList.contains('opened')) {
      resetBoxes();

      boxTeacher.classList.add('opened');
      boxTeacher.querySelector('.closed-svg').classList.add('hidden');
      boxTeacher.querySelector('.open-svg').classList.remove('hidden');
      boxTeacher.querySelector('.blue-text').classList.remove('hidden');
    } else {
      showSection('teacher-ask');
    }
  });

  document.getElementById('back-teacher-ask')
    .addEventListener('click', goHome);

  document.getElementById('back-teacher-login')
    .addEventListener('click', goHome);

  document.getElementById('back-teacher-class')
    .addEventListener('click', goHome);

  document.getElementById('back-student-ask')
    .addEventListener('click', goHome);

  document.getElementById('back-student-info')
    .addEventListener('click', goHome);

  document.getElementById('back-student-choice')
    .addEventListener('click', goHome);

  document.getElementById('back-student-courses')
    .addEventListener('click', goHome);

  document.getElementById('back-student-id')
    .addEventListener('click', goHome);

  document.getElementById('back-from-room')
    .addEventListener('click', function() {
      activeRoomKey = null;
      activeCanUpload = false;

      teacherUploadPanel.classList.add('hidden');

      if (lastReturnSection === 'teacher-create-class') {
        renderTeacherClasses();
        showSection('teacher-create-class');
      } else {
        goHome();
      }
    });

  document.getElementById('teacher-yes')
    .addEventListener('click', function() {
      showSection('teacher-login');
    });

  document.getElementById('teacher-no')
    .addEventListener('click', function() {
      alert("Siz course yaratmaslikni tanladingiz. Bosh sahifaga qaytasiz.");
      goHome();
    });

  document.getElementById('btn-teacher-login')
    .addEventListener('click', function() {
      const email = document.getElementById('t-email').value.trim();
      const name = document.getElementById('t-name').value.trim();

      const res = EduBackend.loginTeacher(email, name);

      if (!res.ok) {
        alert(res.message);
        return;
      }

      showSection('teacher-create-class');
      renderTeacherClasses();
    });

  document.getElementById('btn-create-class')
    .addEventListener('click', function() {
      const className = document.getElementById('class-name').value.trim();
      const classWho = document.getElementById('class-who').value.trim();
      const classLimit = document.getElementById('class-limit').value.trim();
      const classId = document.getElementById('class-id').value.trim();

      const res = EduBackend.createClass(
        className,
        classWho,
        classLimit,
        classId
      );

      if (!res.ok) {
        alert(res.message);
        return;
      }

      document.getElementById('class-name').value = '';
      document.getElementById('class-who').value = '';
      document.getElementById('class-limit').value = '';
      document.getElementById('class-id').value = '';

      alert(res.message);
      renderTeacherClasses();
    });

  function openClassroom(roomKey, title, meta, canUpload, returnTo) {
    activeRoomKey = roomKey;
    activeCanUpload = canUpload;
    lastReturnSection = returnTo;

    document.getElementById('room-title').textContent = title;
    document.getElementById('room-meta').textContent = meta;

    if (canUpload) {
      teacherUploadPanel.classList.remove('hidden');
    } else {
      teacherUploadPanel.classList.add('hidden');
    }

    document.getElementById('post-title').value = '';
    document.getElementById('post-text').value = '';
    document.getElementById('post-image').value = '';
    document.getElementById('post-file').value = '';

    renderRoomPosts();
    showSection('classroom-room');
  }

  function renderTeacherClasses() {
    const classes = EduDB.getClasses();
    const list = document.getElementById('teacher-class-list');

    list.innerHTML = '';

    classes.forEach(function(c) {
      const li = document.createElement('li');
      li.className = 'teacher-class-item';

      const infoSpan = document.createElement('span');

      infoSpan.innerHTML =
        `<strong>${c.name}</strong> (ID: <code>${c.id}</code>) — Kimlar uchun: ${c.who}, Limit: ${c.limit} kishi`;

      const actionsDiv = document.createElement('div');
      actionsDiv.style.display = 'flex';
      actionsDiv.style.gap = '8px';

      const enterBtn = document.createElement('button');
      enterBtn.type = 'button';
      enterBtn.className = 'enter-room-btn';
      enterBtn.textContent = 'Sinfga kirish';

      enterBtn.addEventListener('click', function() {
        openClassroom(
          'id_' + c.id,
          c.name + ' (ID: ' + c.id + ')',
          "O'qituvchi: " + c.teacherName +
          " | Kimlar uchun: " + c.who +
          " | Limit: " + c.limit,
          true,
          'teacher-create-class'
        );
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'delete-room-btn';
      deleteBtn.textContent = "O'chirish";

      deleteBtn.addEventListener('click', function() {
        if (!confirm(`${c.name} sinfini o'chirishni xohlaysizmi?`)) {
          return;
        }

        EduBackend.deleteClass(c.id);
        renderTeacherClasses();
      });

      actionsDiv.appendChild(enterBtn);
      actionsDiv.appendChild(deleteBtn);

      li.appendChild(infoSpan);
      li.appendChild(actionsDiv);

      list.appendChild(li);
    });
  }

  document.getElementById('student-yes')
    .addEventListener('click', function() {
      showSection('student-info');
    });

  document.getElementById('student-no')
    .addEventListener('click', function() {
      alert("Siz hozircha kursga qo'shilmaslikni tanladingiz.");
      goHome();
    });

  document.getElementById('btn-student-info')
    .addEventListener('click', function() {
      const email = document.getElementById('s-email').value.trim();
      const name = document.getElementById('s-name').value.trim();
      const courseLevel = document.getElementById('s-course').value.trim();

      const res = EduBackend.registerStudent(
        email,
        name,
        courseLevel
      );

      if (!res.ok) {
        alert(res.message);
        return;
      }

      showSection('student-choice');
    });

  document.getElementById('btn-public-courses')
    .addEventListener('click', function() {
      detailBox.classList.add('hidden');

      renderCatalog();
      renderMyEnrollments();

      showSection('student-public-courses');
    });

  document.getElementById('course-search')
    .addEventListener('input', renderCatalog);

  document.getElementById('course-level-filter')
    .addEventListener('change', renderCatalog);

  function renderCatalog() {
    const query = document.getElementById('course-search').value.trim();
    const level = document.getElementById('course-level-filter').value;

    const courses = EduBackend.getCourses({
      search: query,
      level: level
    });

    const container = document.getElementById('catalog-list');
    container.innerHTML = '';

    courses.forEach(function(course) {
      const card = document.createElement('div');
      card.className = 'course-card';

      card.innerHTML = `
        <h4>${course.title}</h4>
        <p>O'qituvchi: ${course.teacher} | Daraja: ${course.level} | Joy: ${course.enrolledCount}/${course.seats}</p>
      `;

      const btnsDiv = document.createElement('div');
      btnsDiv.style.display = 'flex';
      btnsDiv.style.gap = '10px';

      const detailBtn = document.createElement('button');
      detailBtn.type = 'button';
      detailBtn.className = 'enter-room-btn';
      detailBtn.textContent = 'Batafsil';

      detailBtn.addEventListener('click', function() {
        selectedCourseId = course.id;

        document.getElementById('detail-title').textContent =
          course.title;

        document.getElementById('detail-meta').textContent =
          `O'qituvchi: ${course.teacher} | Davomiyligi: ${course.duration} | Narx: ${course.price}`;

        document.getElementById('detail-desc').textContent =
          course.description;

        detailBox.classList.remove('hidden');
      });

      const joinBtn = document.createElement('button');
      joinBtn.type = 'button';
      joinBtn.className = 'enter-room-btn';
      joinBtn.textContent = 'Yozilish';

      joinBtn.addEventListener('click', function() {
        handleEnroll(course.id);
      });

      btnsDiv.appendChild(detailBtn);
      btnsDiv.appendChild(joinBtn);

      card.appendChild(btnsDiv);
      container.appendChild(card);
    });
  }

  document.getElementById('btn-enroll-selected')
    .addEventListener('click', function() {
      if (!selectedCourseId) {
        return;
      }

      handleEnroll(selectedCourseId);
    });

  function handleEnroll(courseId) {
    const res = EduBackend.enrollCourse(courseId);

    alert(res.message);

    renderCatalog();
    renderMyEnrollments();
  }

  function renderMyEnrollments() {
    const list = document.getElementById('my-enrollments-list');

    list.innerHTML = '';

    const items = EduBackend.getMyCourses();

    if (items.length === 0) {
      list.innerHTML =
        '<li style="font-size:13px;color:#581c87;">Hali kursga yozilmagansiz.</li>';

      return;
    }

    items.forEach(function(enr) {
      const li = document.createElement('li');
      li.className = 'teacher-class-item';

      const span = document.createElement('span');

      span.innerHTML =
        `<strong>${enr.courseTitle}</strong> — Holati: <em>${enr.status}</em>`;

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'delete-room-btn';
      cancelBtn.textContent = 'Bekor qilish';

      cancelBtn.addEventListener('click', function() {
        EduBackend.cancelEnrollment(enr.id);

        renderCatalog();
        renderMyEnrollments();
      });

      li.appendChild(span);
      li.appendChild(cancelBtn);

      list.appendChild(li);
    });
  }

  document.getElementById('btn-id-input')
    .addEventListener('click', function() {
      showSection('student-id-enter');
    });

  function getStudentMetaPrefix() {
    const st = EduDB.getStudent();

    if (!st) {
      return '';
    }

    return "O'quvchi: " + st.name +
      " (" + st.courseLevel + ") | ";
  }

  document.getElementById('btn-join-id')
    .addEventListener('click', function() {
      const enteredId =
        document.getElementById('enter-class-id').value.trim();

      const res = EduBackend.findClassById(enteredId);

      if (!res.ok) {
        alert(res.message);
        return;
      }

      const foundClass = res.data;

      openClassroom(
        'id_' + foundClass.id,
        foundClass.name + ' (ID: ' + foundClass.id + ')',
        getStudentMetaPrefix() +
          "O'qituvchi: " + foundClass.teacherName +
          " | Kimlar uchun: " + foundClass.who,
        false,
        'step-role'
      );
    });

  document.getElementById('btn-send-post')
    .addEventListener('click', async function() {
      if (!activeRoomKey) {
        return;
      }

      const title =
        document.getElementById('post-title').value.trim();

      const text =
        document.getElementById('post-text').value.trim();

      const imageInput =
        document.getElementById('post-image');

      const fileInput =
        document.getElementById('post-file');

      const res = await EduBackend.addRoomPost(
        activeRoomKey,
        title,
        text,
        imageInput.files[0],
        fileInput.files[0]
      );

      if (!res.ok) {
        alert(res.message);
        return;
      }

      document.getElementById('post-title').value = '';
      document.getElementById('post-text').value = '';

      imageInput.value = '';
      fileInput.value = '';

      renderRoomPosts();
    });

  function renderRoomPosts() {
    const feedList = document.getElementById('room-feed-list');

    feedList.innerHTML = '';

    if (!activeRoomKey) {
      return;
    }

    const posts = EduDB.getRoomPosts(activeRoomKey);

    if (posts.length === 0) {
      feedList.innerHTML =
        '<p style="color:#6b21a8;font-size:14px;">Hali hech qanday material, rasm yoki fayl joylanmagan.</p>';

      return;
    }

    posts.forEach(function(item, index) {
      const card = document.createElement('div');
      card.className = 'feed-item';

      const topRow = document.createElement('div');
      topRow.className = 'feed-top-row';

      const titleEl = document.createElement('h5');
      titleEl.className = 'feed-title';
      titleEl.textContent = item.title || 'Material';

      topRow.appendChild(titleEl);

      if (activeCanUpload) {
        const delPostBtn = document.createElement('button');

        delPostBtn.type = 'button';
        delPostBtn.className = 'delete-post-btn';
        delPostBtn.textContent = "O'chirish";

        delPostBtn.addEventListener('click', function() {
          if (!confirm("Ushbu materialni o'chirishni xohlaysizmi?")) {
            return;
          }

          EduBackend.deleteRoomPost(activeRoomKey, index);
          renderRoomPosts();
        });

        topRow.appendChild(delPostBtn);
      }

      card.appendChild(topRow);

      if (item.text) {
        const p = document.createElement('p');

        p.className = 'feed-text';
        p.textContent = item.text;

        card.appendChild(p);
      }

      if (item.imageData) {
        const img = document.createElement('img');

        img.className = 'feed-image';
        img.src = item.imageData;
        img.alt = 'Yuklangan rasm';

        card.appendChild(img);
      }

      if (item.fileData && item.fileName) {
        const link = document.createElement('a');

        link.className = 'feed-file-link';
        link.href = item.fileData;
        link.download = item.fileName;
        link.textContent = 'Faylni yuklab olish: ' + item.fileName;

        card.appendChild(link);
      }

      feedList.appendChild(card);
    });
  }
});
