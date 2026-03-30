package com.chennu.demo.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.chennu.demo.model.Student;
import com.chennu.demo.repository.StudentRepository;

@Service
public class StudentService {

    @Autowired
    StudentRepository repository;

    public Student saveStudent(Student s) {
        return repository.save(s);
    }
    public List<Student> getStudents() {
    	return repository.findAll();
    	
    }
    public Student getStudentById(int sid) {
    	 return repository.findById(sid).orElse(null);
    }
    public void deleteStudent(int sid) {
    	repository.deleteById(sid);
    }
}
