package kh.edu.istad.platform.business.domain.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record ProductQueryResult(
        UUID id,
        UUID businessId,
        String name,
        String description,
        BigDecimal price,
        int quantity,
        boolean available
) {}
