import java.util.Scanner;

public class PrimeNumber {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);

        System.out.print("Enter number to check prime number: ");
        int number = input.nextInt();

        boolean isPrime = true;

        if (number <= 1) {
            isPrime = false;
        } else {
            for (int i = 2; i < number; i++) {
                if (number % i == 0) {
                    isPrime = false;
                }
            }
        }

        if (isPrime) {
            System.out.println("The number " + number + " is a prime number");
        } else {
            System.out.println("The number " + number + " is not a prime number");
        }

        input.close();
    }
}
