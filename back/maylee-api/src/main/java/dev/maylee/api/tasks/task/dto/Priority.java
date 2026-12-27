package dev.maylee.api.tasks.task.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

// En minuscules dans le JSON, comme dans le front
public enum Priority {
    @JsonProperty("high") HIGH,
    @JsonProperty("medium") MEDIUM,
    @JsonProperty("low") LOW
}
