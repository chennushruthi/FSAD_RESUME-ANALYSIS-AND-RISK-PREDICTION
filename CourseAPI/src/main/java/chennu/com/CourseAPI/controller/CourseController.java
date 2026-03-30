package chennu.com.CourseAPI.controller;

import chennu.com.CourseAPI.model.Course;
import chennu.com.CourseAPI.service.CourseService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/courses")
public class CourseController {

    private final CourseService service;

    public CourseController(CourseService service) {
        this.service = service;
    }
    // 1. Add Course
    @PostMapping
    public ResponseEntity<String> addCourse(@RequestBody Course course) {
        service.addCourse(course);
        return ResponseEntity.status(HttpStatus.CREATED).body("Course added successfully!");
    }

    // 2. Get All Courses
    @GetMapping
    public ResponseEntity<List<Course>> getAllCourses() {
        return ResponseEntity.ok(service.getAllCourses());
    }

    // 3. Get Course by ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getCourseById(@PathVariable int id) {
        Course course = service.getCourse(id);
        if(course == null)
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Course not found!");
        return ResponseEntity.ok(course);
    }

    // 4. Update Course
    @PutMapping("/{id}")
    public ResponseEntity<String> updateCourse(@PathVariable int id, @RequestBody Course course) {
        boolean updated = service.updateCourse(id, course);
        if(!updated) return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Course not found!");
        return ResponseEntity.ok("Course updated successfully!");
    }

    // 5. Delete Course
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteCourse(@PathVariable int id) {
        boolean deleted = service.deleteCourse(id);
        if(!deleted) return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Course not found!");
        return ResponseEntity.ok("Course deleted successfully!");
    }

    // 6. Search Course by Title
    @GetMapping("/search/{title}")
    public ResponseEntity<List<Course>> searchCourse(@PathVariable String title) {
        List<Course> courses = service.searchCourseByTitle(title);
        return ResponseEntity.ok(courses);
    }
}