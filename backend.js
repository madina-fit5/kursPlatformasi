const updated = enrollments.filter(function(e) { return e.id !== enrollmentId; });
    EduDB.saveEnrollments(updated);

    const courses = EduDB.getCourses();
    const course = courses.find(function(c) { return c.id === target.courseId; });
    if (course && course.enrolledCount > 0) {
      course.enrolledCount -= 1;
      EduDB.saveCourses(courses);
    }
  },

  findClassById(enteredId) {
    if (!enteredId) {
      return { ok: false, message: "Iltimos, sinf ID sini yozing!" };
    }
    const foundClass = EduDB.getClasses().find(function(c) { return c.id === enteredId; });
    if (!foundClass) {
      return { ok: false, message: "Bunday Sinf ID topilmadi! O'qituvchi bergan ID ni tekshirib qaytadan yozing." };
    }
    return { ok: true, data: foundClass };
  },

  async addRoomPost(roomKey, title, text, imageFile, attachedFile) {
    if (!this.requireAdmin()) {
      return { ok: false, message: "Faqat o'qituvchi material joylay oladi!" };
    }
    if (!title && !text && !imageFile && !attachedFile) {
      return { ok: false, message: "Iltimos, mavzu, izoh yozing, rasm yoki fayl tanlang!" };
    }

    let imageData = null;
    let fileData = null;
    let fileName = null;

    try {
      if (imageFile) {
        imageData = await EduLib.readFileAsDataURL(imageFile);
      }
      if (attachedFile) {
        fileData = await EduLib.readFileAsDataURL(attachedFile);
        fileName = attachedFile.name;
      }
    } catch (e) {
      return { ok: false, message: "Faylni o'qishda xatolik yuz berdi." };
    }

    const posts = EduDB.getRoomPosts(roomKey);
    posts.unshift({
      title: title,
      text: text,
      imageData: imageData,
      fileData: fileData,
      fileName: fileName
    });

    try {
      EduDB.saveRoomPosts(roomKey, posts);
    } catch (e) {
      return { ok: false, message: "Fayl hajmi brauzer xotirasi uchun kattalik qildi. Kichikroq rasm yoki fayl tanlang." };
    }

    return { ok: true };
  },

  deleteRoomPost(roomKey, index) {
    if (!this.requireAdmin()) return;
    const posts = EduDB.getRoomPosts(roomKey);
    posts.splice(index, 1);
    EduDB.saveRoomPosts(roomKey, posts);
  }
};