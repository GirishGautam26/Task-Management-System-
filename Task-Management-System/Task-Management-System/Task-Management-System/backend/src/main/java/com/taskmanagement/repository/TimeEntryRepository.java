package com.taskmanagement.repository;

import com.taskmanagement.model.Task;
import com.taskmanagement.model.TimeEntry;
import com.taskmanagement.model.User;
import com.taskmanagement.model.enums.TimeEntryType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TimeEntryRepository extends JpaRepository<TimeEntry, Long> {

    List<TimeEntry> findByUser(User user);

    List<TimeEntry> findByTask(Task task);

    List<TimeEntry> findByUserAndTask(User user, Task task);

    @Query("SELECT te FROM TimeEntry te WHERE te.user = :user AND te.startTime >= :startDate AND te.startTime <= :endDate")
    List<TimeEntry> findByUserAndDateRange(
        @Param("user") User user,
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate);

    @Query("SELECT te FROM TimeEntry te WHERE te.task = :task AND te.startTime >= :startDate AND te.startTime <= :endDate")
    List<TimeEntry> findByTaskAndDateRange(
        @Param("task") Task task,
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate);

    @Query("SELECT te FROM TimeEntry te WHERE te.type = :type AND te.user = :user")
    List<TimeEntry> findByTypeAndUser(@Param("type") TimeEntryType type, @Param("user") User user);

    @Query("SELECT te FROM TimeEntry te WHERE te.isBillable = :billable AND te.user = :user")
    List<TimeEntry> findByBillableAndUser(@Param("billable") Boolean billable, @Param("user") User user);

    @Query("SELECT SUM(te.durationMinutes) FROM TimeEntry te WHERE te.user = :user AND te.startTime >= :startDate AND te.startTime <= :endDate")
    Integer getTotalTimeForUserInDateRange(
        @Param("user") User user,
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate);

    @Query("SELECT SUM(te.durationMinutes) FROM TimeEntry te WHERE te.task = :task")
    Integer getTotalTimeForTask(@Param("task") Task task);

    @Query("SELECT te FROM TimeEntry te WHERE te.endTime IS NULL ORDER BY te.startTime DESC")
    List<TimeEntry> findActiveTimeEntries();

    @Query("SELECT te FROM TimeEntry te WHERE te.endTime IS NULL AND te.user = :user ORDER BY te.startTime DESC")
    List<TimeEntry> findActiveTimeEntriesForUser(@Param("user") User user);
}
