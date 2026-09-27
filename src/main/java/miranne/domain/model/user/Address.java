package miranne.domain.model.user;

import java.util.UUID;

public class Address {

    private final UUID id;
    private final String title;
    private final String fullName;
    private final String phone;
    private final String city;
    private final String district;
    private final String neighborhood;
    private final String addressLine;
    private final String postalCode;
    private boolean isDefault;

    public Address(UUID id, String title, String fullName, String phone,
                   String city, String district, String neighborhood,
                   String addressLine, String postalCode, boolean isDefault) {
        this.id = id;
        this.title = title;
        this.fullName = fullName;
        this.phone = phone;
        this.city = city;
        this.district = district;
        this.neighborhood = neighborhood;
        this.addressLine = addressLine;
        this.postalCode = postalCode;
        this.isDefault = isDefault;
    }

    public UUID getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getFullName() {
        return fullName;
    }

    public String getPhone() {
        return phone;
    }

    public String getCity() {
        return city;
    }

    public String getDistrict() {
        return district;
    }

    public String getNeighborhood() {
        return neighborhood;
    }

    public String getAddressLine() {
        return addressLine;
    }

    public String getPostalCode() {
        return postalCode;
    }

    public boolean isDefault() {
        return isDefault;
    }

    void setDefault(boolean isDefault) {
        this.isDefault = isDefault;
    }
}
