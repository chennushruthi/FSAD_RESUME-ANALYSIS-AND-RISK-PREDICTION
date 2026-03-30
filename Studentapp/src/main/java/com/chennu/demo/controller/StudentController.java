package com.chennu.demo.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.chennu.demo.model.Student;
import com.chennu.demo.service.StudentService;

@RestController
public class StudentController {

    @Autowired
    StudentService service;

    @PostMapping("/students")
    public Student addStudent(@RequestBody Student s) {
        return service.saveStudent(s);
    }
    
    @GetMapping("/students")
    public List<Student> getStudents(){
    	return service.getStudents();
    }
    @GetMapping("/students/{sid}")
    public Student getStudentById(@PathVariable int sid) {
    	return service.getStudentById(sid);
    }
    @DeleteMapping("/students/{sid}")
    public void deleteStudent(@PathVariable int sid)
    {
    	service.deleteStudent(sid);
    }
    
}