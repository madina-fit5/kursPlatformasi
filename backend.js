const Backend = {
  getAllClasses() {
    return DB.load().classes;
  },

  getClassById(id) {
    const cleanId = id.trim().toUpperCase();
    return this.getAllClasses().find(c => c.id.toUpperCase() === cleanId);
  },

  createClass({ name, who, limit, id, teacherName }) {
    const data = DB.load();
    const cleanId = id.trim().toUpperCase();

    if (data.classes.some(c => c.id.toUpperCase() === cleanId)) {
      return { ok: false, error: 'Bunday ID li sinf allaqachon mavjud!' };
    }

    const newClass = {
      id: cleanId,
      name: name.trim(),
      who: who.trim() || 'Barcha',
      limit: Number(limit) || 30,
      level: "Boshlang'ich",
      teacher: teacherName,
      desc: `${who} uchun maxsus kurs.`,
      isPublic: true,
      students: [],
      posts: []
    };

    data.classes.push(newClass);
    DB.save(data);
    return { ok: true, data: newClass };
  },

  enrollStudent(classId, studentInfo) {
    const data = DB.load();
    const cls = data.classes.find(c => c.id === classId);
    if (!cls) return { ok: false, error: 'Sinf topilmadi' };

    const alreadyIn = cls.students.some(s => s.email === studentInfo.email);
    if (!alreadyIn) {
      if (cls.students.length >= cls.limit) {
        return { ok: false, error: "Sinfda bo'sh joy qolmagan!" };
      }
      cls.students.push(studentInfo);
      DB.save(data);
    }
    return { ok: true, data: cls };
  },

  addPost(classId, post) {
    const data = DB.load();
    const cls = data.classes.find(c => c.id === classId);
    if (!cls) return false;

    cls.posts.unshift({
      id: Date.now(),
      ...post,
      date: new Date().toLocaleDateString('uz-UZ')
    });
    DB.save(data);
    return true;
  }
};