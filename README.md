# Educataional enterprise manager 
## Description
The application I will introduce is intended for tutoring centers, schools and other educational enterprises that have to deal with students, their records, and enrolled courses. This application will help such enterprises by providing a platform where they can store student information, may include but is not limited to: name, age, grade (or the level they are working in, and start date. Additional actions will be decided and implemented based on the user interview but may include enrolling and/or withdrawing students, finding a specific student's record, and counting active students.  

Such an application will be useful firstly because it reduces human focus. In tutoring centers run without digital platforms, normally the receptionist memorizes the majority of the information and uses physical paper records to organize students; however, this puts too much emphasis on one person or group, and in case of their absence, the center will have a hard time managing students with just access to physical records, considering how hard it will be to locate a specific record or the possibility of it being lost or destroyed. By contrast in a digital space anyone with little to no training can search a student, read the required information and arrange required material. It also reduces the chances of files being lost, destroyed or mishandled.

## User Interview
I interviewed with a Kumon tutoring center manager and introduced her to my overall idea and gave them a quick rundown of my intended program and how it would be used in such an environment. Overall she had a positive view and believed with couple of modification a friendly user interference it can be  a successful program. I learned that classifying students into just two cases of withdrawal and enrolled is not enough. She told me a good number of their students pause occasionally, due to different reasons such as vacation, schoolwork, easy coursework, etc. Therefore, I am now considering defining a type of class (status) which consists of paused, active, and stopped. In the case of stopped, they have stopped all cooperation, and the other two cases were previously explained. They wanted one operation for changing status of a student and one that is solely defined to add new students to the list or remove them as they desire. She also mentioned that one thing she needs to consider is the number of tutors she has that day and each tutor can take up to 3 students at a time. Terfore I will be adding a tutor number on MAkelistStudent.


This file is where you will capture details about your 210 project. 

### Project Specification

The project specifications can be found in [ELMS](https://elms.ltic.ubc.ca/#/2026w1/cpsc-210/project).

### Repository Mechanics

The mechanics of working with this repository can be found in [DEV.md](DEV.md).

For Phase 1 you will mainly edit this file and add new model files to your `src/` directory and test files in your `test/` directory.Most of the provided files will be used in Phase 2 and Phase 3 (specifically the Framework files, described in [FRAMEWORK.md](FRAMEWORK.md)). 
### GenAi useage disclosure

Inthe project genai was used mainly for purposes of learning unfammilar concepts, finding a way to implement change status function(mainly to udnersatnd PUT since it was not tought and google was not complelty understandable), and some to understand and learnnew functions taht were used for etsting 

### Story 1: View students in a specific subjet

#### Statement

> As a tutoring center manager, I want to view every student that share the same subject, so that I can group students in the same subject with a tutor that excels in that subject.

#### Success Criteria

* If I have CenterPlan the view function returns the list of students in the same subject all their information 
* If the CenterPlan has not students in that subject it should return an empty list of students


#### Error Criteria

* If the input CenterPlan has an empty student list the function should produce an error saying there is nothing to filter for students with simmilar subject

### Story 2: EnrollStudent

#### Statement

> As a tutoring center manager, I want to enroll students into a CenterPlan so I can plan for them, prepare material, arrange tutors and make sure they are educated well.
#### Success Criteria

* If I enroll a student in A centerplan, I should be able to view that student in the Centerplan list of students.
* If I add a student to Centerplan, her information should not be altered and should mainatin her information and Status when viewed in CenterPlan.
* When I add a student the already enrolled students should remain in the CenterPlan studentlist and not be removed or altered.

#### Error Criteria


* If a student is Already enrolled, in a Centerplan, trying to enroll him will produce an error stating that his already enrolled.
* If the number of students in a Centerplan excceds the tutor handling treshold caculated by (number of tutors *3) since each tutor can handle three students at max, the programm will produce an error stating the breach of tutor handle limit.

### Story 3: SearchStudent

#### Statement

> As a tutoring center manager, I want to search for students in the CenterPlan so that I can have quick information about them and their enrollment status and if I should expect them.
#### Success Criteria

* If I search a student that is enrolled in the Centerplan with several or one enrolled students, I should get back the searched student's information 
* When searchign for a student the function should not modify or change any of the students' information or the CenterPlan info

#### Error Criteria

* If a student is not present in a CenterPlan, the programm should produce an error stating that such student was not found in the student list.

### Story 4: ChangeStatus

#### Statement

> As a tutoring center manager, I want to change student status at any given time between (active,paused or stopped) so I can stop, resume or start planning their scedule and preparing material
#### Success Criteria

* If I change a student status to a new status (eg from active to stopped), the status of the student should be modified to reflect that state ("stopped")
* If I change a student status it should not lead to any other modification ot the centreplan or other students informations

#### Error Criteria

* If a student's new status is same as their current ones it shouuld produce an error saying the students status is already what is intended
* If a student name cannot be found in the centrePlan it should give an error stating that his student is not in the centrePlan

### Story 5: SaveCentrePlan

#### Statement
As a tutoring centre manager, I want to save the CentrePlan after some changes are done and final, so when server restarts, i can acsses the latest data and note lose any information.
#### Success Criteria
* After the server restars, the latest saved Centreplan version is loaded from the SaveCentrePlan.
* The loaded CentrePlan has the same number of tutors and student list as the saved CentrePlan.

#### Error Criteria
* If the funcntion is not able to save file, it should report an error indicating that the data could not be save and why not.

### Story 6: LoadCentrePlan
As a tutoring centre manager, I want application load the previously saved data through SaveCentrePlan when the server starts, so each time I can continue managing students, whitout having to enter the CentrePlan again.

#### Success Criteria
* When server starts, it loads the data previously saved througgh SaveCentrePlan into an  empty CentrePlan.
* The restored CentrePlan holds the same tutorNo and same student list as the one saved before.
* If there are no previously saved CentrePlans it starts with an empty list.

#### Error Criteria
* When the file cannot be read or does not conatin a valid JSON, or has data that is meet requirments of a valid centreplan, it returns an error having loaded nothing and stating why not.


### Story 7: Remove Student
As a tutoring centre manager, I want to remove specfifc students from centreplan in cases of moving, leaving, being sick, etc. So that I can fill the extra spots and keep the profits
#### Success Criteria
* If the student is in the centrePlan studentList, If I remove them, they will be removed from centreplan studentlist
* When I search for the removed student the system gives an error stating they could not be found.

#### Error Criteria
* If no student with the given info does not exist the function produces an error stating the student could not be found.
* If the studentList of centreplan is empty, the function gives an error stating the list is empty

### Story 8: StudentCount
As a tutoring centre manager, I want to be able to see  the number of students enrolled in a centreplan Studentlist, so I can mointor enrolled students and plan for tutor recuritment an dassignment.
#### Success Criteria
* When I requqest student count, the function return the number of all students in the CentrePlan.
* For an empty studentlist of a centreplan the function return 0.
* After getting the count of students, the centreplan and its student plan remains unchanged.

#### Error Criteria
* Given that the Centreplan is invalid or cannot be found when I request the student count, the system gives an error stating such centreplan does not exist.