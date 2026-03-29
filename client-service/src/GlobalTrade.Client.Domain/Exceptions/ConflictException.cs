using System;
namespace GlobalTrade.Client.Domain.Exceptions;
public class ConflictException : Exception
{
    public ConflictException(string message) : base(message) { }
}
