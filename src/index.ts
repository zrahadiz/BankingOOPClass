function generateId(): string {
  return Math.random().toString(36).substring(2, 10);
}

abstract class Transaction {
  id: string;
  amount: number;
  timestamp!: Date;

  constructor(amount: number) {
    if (amount <= 0) throw new Error("Transaction amount must be positive");

    this.id = generateId();
    this.amount = amount;
  }

  abstract execute(): void;

  abstract getInfo(): string;
}

class Account {
  name: string;
  private balance: number;
  private transactions: Transaction[] = [];

  constructor(name: string, initialBalance: number = 0) {
    this.name = name;
    this.balance = initialBalance;
  }

  deposit(amount: number): void {
    if (amount <= 0) throw new Error("Deposit amount must be positive");
    this.balance += amount;
  }

  withdraw(amount: number): void {
    if (amount > this.balance) throw new Error("Insufficient balance");
    this.balance -= amount;
  }

  transfer(target: Account, amount: number): void {
    if (amount > this.balance) throw new Error("Insufficient balance");
    this.withdraw(amount);
    target.deposit(amount);
  }

  addTransaction(t: Transaction) {
    this.transactions.push(t);
  }

  getBalance(): number {
    return this.balance;
  }

  getTransactionHistory(): void {
    console.log(`\nTransaction History for ${this.name}:`);
    if (this.transactions.length === 0) {
      console.log("No transactions yet.");
      return;
    }
    this.transactions.forEach((t) => console.log(t.getInfo()));
    console.log(`Final balance: ${this.balance}`);
  }
}

class DepositTransaction extends Transaction {
  private account: Account;

  constructor(account: Account, amount: number) {
    super(amount);
    this.account = account;
  }

  execute(): void {
    this.timestamp = new Date();
    this.account.deposit(this.amount);
    this.account.addTransaction(this);
  }

  getInfo(): string {
    return `[${this.timestamp.toISOString()}] Deposit: +${this.amount} (ID: ${
      this.id
    })`;
  }
}

class WithdrawTransaction extends Transaction {
  private account: Account;

  constructor(account: Account, amount: number) {
    super(amount);
    this.account = account;
  }

  execute(): void {
    this.timestamp = new Date();
    this.account.withdraw(this.amount);
    this.account.addTransaction(this);
  }

  getInfo(): string {
    return `[${this.timestamp.toISOString()}] Withdraw: -${this.amount} (ID: ${
      this.id
    })`;
  }
}

class TransferTransaction extends Transaction {
  private fromAccount: Account;
  private toAccount: Account;

  constructor(fromAccount: Account, toAccount: Account, amount: number) {
    super(amount);
    this.fromAccount = fromAccount;
    this.toAccount = toAccount;
  }

  execute(): void {
    this.timestamp = new Date();
    this.fromAccount.transfer(this.toAccount, this.amount);
    this.fromAccount.addTransaction(this);
    this.toAccount.addTransaction(this);
  }

  getInfo(): string {
    return `[${this.timestamp.toISOString()}] Transfer: -${this.amount} from ${
      this.fromAccount.name
    } to ${this.toAccount.name} (ID: ${this.id})`;
  }
}

// For testing purposes
const accountA = new Account("Alice", 1000);
const accountB = new Account("Bob", 500);

// deposit
const deposit1 = new DepositTransaction(accountA, 200);
deposit1.execute();

// withdraw
const withdraw1 = new WithdrawTransaction(accountA, 150);
withdraw1.execute();

// transfer
const transfer1 = new TransferTransaction(accountA, accountB, 300);
transfer1.execute();

// print transaction histories
accountA.getTransactionHistory();
accountB.getTransactionHistory();

// print final balances
console.log(`\nFinal Balance of ${accountA.name}: ${accountA.getBalance()}`);
console.log(`Final Balance of ${accountB.name}: ${accountB.getBalance()}`);
