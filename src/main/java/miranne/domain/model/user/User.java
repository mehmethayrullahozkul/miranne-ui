package miranne.domain.model.user;

import miranne.domain.model.common.UserRole;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public class User {

    private final UUID id;
    private final Email email;
    private final String passwordHash;
    private final String firstName;
    private final String lastName;
    private final PhoneNumber phone;
    private final UserRole role;
    private final List<Address> addresses;
    private final boolean enabled;
    private final Instant createdAt;
    private final Instant updatedAt;

    public User(UUID id, Email email, String passwordHash, String firstName, String lastName,
                PhoneNumber phone, UserRole role, List<Address> addresses, boolean enabled,
                Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.email = email;
        this.passwordHash = passwordHash;
        this.firstName = firstName;
        this.lastName = lastName;
        this.phone = phone;
        this.role = role;
        this.addresses = new ArrayList<>(addresses != null ? addresses : Collections.emptyList());
        this.enabled = enabled;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public void addAddress(Address address) {
        addresses.add(address);
    }

    public void removeAddress(UUID addressId) {
        addresses.removeIf(a -> a.getId().equals(addressId));
    }

    public void setDefaultAddress(UUID addressId) {
        for (Address address : addresses) {
            address.setDefault(address.getId().equals(addressId));
        }
    }

    public Optional<Address> getDefaultAddress() {
        return addresses.stream()
                .filter(Address::isDefault)
                .findFirst();
    }

    public UUID getId() {
        return id;
    }

    public Email getEmail() {
        return email;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public PhoneNumber getPhone() {
        return phone;
    }

    public UserRole getRole() {
        return role;
    }

    public List<Address> getAddresses() {
        return Collections.unmodifiableList(addresses);
    }

    public boolean isEnabled() {
        return enabled;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
