const EduDB = {
  keys: {
    teacher: 'currentTeacher',
    student: 'currentStudent',
    classes: 'savedClasses',
    courses: 'catalogCourses',
    enrollments: 'courseEnrollments',
    roomPrefix: 'room_posts_'
  },

  seedCourses() {
    if (!localStorage.getItem(this.keys.courses)) {
      const initial = [
        {
          id: 'c1',
          title: 'HTML & CSS Asoslari',
          teacher: 'Sardor Rahimov',
          level: "Boshlang'ich",
          duration: '6 hafta',
          price: 'Bepul',
          seats: 25,
          enrolledCount: 0,
          description: 'Semantik HTML5, Flexbox, Grid va responsiv sahifalar.'
        },
        {
          id: 'c2',
          title: "JavaScript Boshlang'ich",
          teacher: 'Madina Karimova',
          level: "Boshlang'ich",
          duration: '8 hafta',
          price: 'Bepul',
          seats: 20,
          enrolledCount: 0,
          description: "O'zgaruvchilar, funksiyalar, massivlar, DOM va hodisalar."
        },
        {
          id: 'c3',
          title: 'C++ Dasturlash',
          teacher: 'Jasur Alimov',
          level: "O'rta",
          duration: '10 hafta',
          price: 'Bepul',
          seats: 15,
          enrolledCount: 0,
          description: "Sikl, massiv, funksiyalar, ko'rsatkichlar va OOP asoslari."
        }
      ];
      localStorage.setItem(this.keys.courses, JSON.stringify(initial));
    }
  },

  setTeacher(data) {
    localStorage.setItem(this.keys.teacher, JSON.stringify({ ...data, role: 'admin' }));
  },

  getTeacher() {
    return JSON.parse(localStorage.getItem(this.keys.teacher)) || null;
  },

  setStudent(data) {
    localStorage.setItem(this.keys.student, JSON.stringify({ ...data, role: 'student' }));
  },

  getStudent() {
    return JSON.parse(localStorage.getItem(this.keys.student)) || null;
  },

  getClasses() {
    return JSON.parse(localStorage.getItem(this.keys.classes)) || [];
  },

  saveClasses(classes) {
    localStorage.setItem(this.keys.classes, JSON.stringify(classes));
  },

  getCourses() {
    this.seedCourses();
    return JSON.parse(localStorage.getItem(this.keys.courses)) || [];
  },

  saveCourses(courses) {
    localStorage.setItem(this.keys.courses, JSON.stringify(courses));
  },

  getEnrollments() {
    return JSON.parse(localStorage.getItem(this.keys.enrollments)) || [];
  },

  saveEnrollments(enrollments) {
    localStorage.setItem(this.keys.enrollments, JSON.stringify(enrollments));
  },

  getRoomPosts(roomKey) {
    return JSON.parse(localStorage.getItem(this.keys.roomPrefix + roomKey)) || [];
  },

  saveRoomPosts(roomKey, posts) {
    localStorage.setItem(this.keys.roomPrefix + roomKey, JSON.stringify(posts));
  },

  deleteRoomPosts(roomKey) {
    localStorage.removeItem(this.keys.roomPrefix + roomKey);
  }
};