using System;
namespace GlobalTrade.Client.Domain.Exceptions;
public class NotFoundException : Exception
{
    public NotFoundException(string message) : base(message) { }
}
