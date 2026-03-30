package com.chennu.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.chennu.demo.model.Student;

public interface StudentRepository extends JpaRepository<Student,Integer>{
	

}
