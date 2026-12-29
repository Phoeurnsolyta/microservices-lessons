package kh.edu.istad.platform.business.persistence.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.util.UUID;

@Document(collection = "products")
public record ProductDocument(
        @Id UUID id,
        UUID businessId,
        String name,
        String description,
        BigDecimal price,
        int quantity,
        boolean available
) {}
