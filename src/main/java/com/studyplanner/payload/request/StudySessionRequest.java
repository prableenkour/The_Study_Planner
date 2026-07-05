package com.studyplanner.payload.request;

import lombok.Data;

@Data
public class StudySessionRequest {
    // Accept either subjectId or subject.id (frontend variations)
    private Long subjectId;
    private Integer duration;
    private String notes;
    private String date; // yyyy-MM-dd
    // in case frontend sends subject:{id:...}
    private SubjectRef subject;

    @Data
    public static class SubjectRef {
        private Long id;
    }
}
