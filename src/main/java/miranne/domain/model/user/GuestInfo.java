package miranne.domain.model.user;

public final class GuestInfo {

    private final String firstName;
    private final String lastName;
    private final Email email;
    private final PhoneNumber phone;
    private final Address shippingAddress;
    private final Address billingAddress;

    public GuestInfo(String firstName, String lastName, Email email, PhoneNumber phone,
                     Address shippingAddress, Address billingAddress) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.phone = phone;
        this.shippingAddress = shippingAddress;
        this.billingAddress = billingAddress != null ? billingAddress : shippingAddress;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public Email getEmail() {
        return email;
    }

    public PhoneNumber getPhone() {
        return phone;
    }

    public Address getShippingAddress() {
        return shippingAddress;
    }

    public Address getBillingAddress() {
        return billingAddress;
    }
}
