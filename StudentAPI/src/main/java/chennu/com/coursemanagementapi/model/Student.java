package chennu.com.coursemanagementapi.model;

public class Student {
	 private int id;
	    private String name;
	    private String department;

	    public Student() {}
	    public Student(int id, String name, String department) {
	        this.id = id;
	        this.name = name;
	        this.department = department;
	    }

	    // getters & setters
	    public int getId() { return id; }
	    public void setId(int id) { this.id = id; }
	    public String getName() { return name; }
	    public void setName(String name) { this.name = name; }
	    public String getDepartment() { return department; }
	    public void setDepartment(String department) { this.department = department; }
	}
