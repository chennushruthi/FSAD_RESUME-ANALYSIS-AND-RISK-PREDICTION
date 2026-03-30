package chennu.com.CourseAPI.service;

import chennu.com.CourseAPI.model.Course;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class CourseService {

    private Map<Integer, Course> courseMap = new HashMap<>();

    // Add course
    public void addCourse(Course course) {
        courseMap.put(course.getCourseId(), course);
    }

    // Get all courses
    public List<Course> getAllCourses() {
        return new ArrayList<>(courseMap.values());
    }

    // Get course by ID
    public Course getCourse(int id) {
        return courseMap.get(id);
    }

    // Update course
    public boolean updateCourse(int id, Course course) {
        if(courseMap.containsKey(id)) {
            courseMap.put(id, course);
            return true;
        }
        return false;
    }

    // Delete course
    public boolean deleteCourse(int id) {
        return courseMap.remove(id) != null;
    }

    // Search course by title
    public List<Course> searchCourseByTitle(String title) {
        List<Course> result = new ArrayList<>();
        for(Course c : courseMap.values()) {
            if(c.getTitle().equalsIgnoreCase(title)) {
                result.add(c);
            }
        }
        return result;
    }
}