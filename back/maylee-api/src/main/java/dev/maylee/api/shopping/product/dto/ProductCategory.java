package dev.maylee.api.shopping.product.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public enum ProductCategory {
    @JsonProperty("produce") PRODUCE,
    @JsonProperty("bakery") BAKERY,
    @JsonProperty("meat") MEAT,
    @JsonProperty("fish") FISH,
    @JsonProperty("dairy") DAIRY,
    @JsonProperty("grocery") GROCERY,
    @JsonProperty("drinks") DRINKS,
    @JsonProperty("frozen") FROZEN,
    @JsonProperty("household") HOUSEHOLD,
    @JsonProperty("other") OTHER
}
